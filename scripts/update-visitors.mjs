// Asks Google Analytics how many people visited each site, and writes the numbers to _data/visitors.json.
// GitHub runs it once a day, see .github/workflows/visitors.yml. It needs Node 20 or newer and no packages.
import { createSign } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const TOOLS_FILE = new URL('../_data/tools.yml', import.meta.url);
const VISITORS_FILE = new URL('../_data/visitors.json', import.meta.url);

const ACCESS = 'https://www.googleapis.com/auth/analytics.readonly';
const ACCOUNTS_ADDRESS = 'https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200';
const FIRST_DAY = '2015-08-14'; // the earliest day that Google Analytics accepts, so a report covers all visits

async function ask(address, options) {
	const response = await fetch(address, options);
	const answer = await response.json();
	if (!response.ok) {
		throw new Error(`${new URL(address).host} answered ${response.status}: ${answer.error?.message ?? answer.error_description ?? 'no reason given'}`);
	}
	return answer;
}

/** Change the key of the service account for a pass that is valid for one hour. */
async function getPass({ client_email, private_key, token_uri }) {
	const now = Math.floor(Date.now() / 1000);
	const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
	const claim = { iss: client_email, scope: ACCESS, aud: token_uri, iat: now, exp: now + 3600 };
	const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode(claim)}`;
	const signature = createSign('RSA-SHA256').update(unsigned).sign(private_key, 'base64url');

	const { access_token } = await ask(token_uri, {
		method: 'POST',
		body: new URLSearchParams({
			grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
			assertion: `${unsigned}.${signature}`
		})
	});
	return access_token;
}

/** Find every Analytics property that the owner shared with the service account. */
async function getProperties(headers) {
	const { accountSummaries = [] } = await ask(ACCOUNTS_ADDRESS, { headers });
	const properties = accountSummaries.flatMap(({ propertySummaries = [] }) => propertySummaries);
	if (properties.length === 0) {
		throw new Error('The service account sees no Google Analytics property. Add its email as a Viewer.');
	}
	return properties.map(({ property }) => property);
}

/** Count the visitors of the given sites in one property, as [site, count] pairs. */
async function countVisitors(property, sites, headers) {
	const { rows = [] } = await ask(`https://analyticsdata.googleapis.com/v1beta/${property}:runReport`, {
		method: 'POST',
		headers,
		body: JSON.stringify({
			dateRanges: [{ startDate: FIRST_DAY, endDate: 'yesterday' }],
			dimensions: [{ name: 'hostName' }],
			metrics: [{ name: 'totalUsers' }],
			dimensionFilter: { filter: { fieldName: 'hostName', inListFilter: { values: sites } } }
		})
	});
	return rows.map(({ dimensionValues, metricValues }) => [dimensionValues[0].value, Number(metricValues[0].value)]);
}

const key = process.env.GOOGLE_ANALYTICS_KEY;
if (!key) throw new Error('GOOGLE_ANALYTICS_KEY is empty. It must hold the JSON key of the service account.');

const tools = await readFile(TOOLS_FILE, 'utf8');
const sites = [...tools.matchAll(/^\s+url: https:\/\/(\S+)$/gm)].map(([, site]) => site);

const headers = { authorization: `Bearer ${await getPass(JSON.parse(key))}` };
const properties = await getProperties(headers);
const counts = (await Promise.all(properties.map((property) => countVisitors(property, sites, headers)))).flat();

// Two properties can count the same site. Adding them would count each person twice, so the larger number stays.
const visitorsOf = (site) => Math.max(0, ...counts.filter(([name]) => name === site).map(([, count]) => count));

// The page cannot add the comma of "1,240" itself, so the file holds the finished text.
const visitors = Object.fromEntries(
	sites.filter((site) => visitorsOf(site) > 0).map((site) => [site, visitorsOf(site).toLocaleString('en-US')])
);
await writeFile(VISITORS_FILE, JSON.stringify(visitors, null, '\t') + '\n');
console.log(visitors);
