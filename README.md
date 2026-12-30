# infoicy

The first page of https://infoicy.com, with links to the tools on its subdomains.

## Add or change a tool

1. Edit `_data/tools.yml`. The tools stand under the year of their first version, and the newest is first. Each tool has a name, an address, a picture and, if the name does not say it all, one short line. `works: true` shows the tag "Works", and `works: false` shows "Not working".
2. Put a picture of 800 x 500 pixels into `images/`.
3. Push to `main`. GitHub Pages builds the page with Jekyll and publishes it.

`index.html` holds the layout and the styles. When the look of the page changes, `social-share.png` needs a new picture too. It shows when a person shares the link.

## Visitor numbers

Each tool can show how many people visited it. The numbers come from Google Analytics.

- `.github/workflows/visitors.yml` runs once a day. It writes the numbers to `_data/visitors.json` and publishes the page.
- `scripts/update-visitors.mjs` reads every Analytics property that the service account can see.
- The secret `GOOGLE_ANALYTICS_KEY` of this repo holds the JSON key of that service account. Its email needs the Viewer role in Google Analytics.
- A tool without a number shows none. Fuji, HDR Merger, Green Diamond, Model Trainer, crossfilter-charts, Math Worksheet and Investment Calculator have a counter since 30 December 2026, so their numbers start on that day.
- A new tool needs the same Google Analytics tag in its page. `index.html` of the Timer repo has an example.

The workflow is off until the secret exists. To turn it on, run `gh workflow enable visitors.yml` and then `gh workflow run visitors.yml`.

## Tools that moved here

WordObject and Invoicelet had their own domains, wordobject.com and invoicelet.com. On 30 December 2026 the first one had expired, and the owner chose to let the second one expire. Both now live at `wordobject.infoicy.com` and `invoicelet.infoicy.com`, as Vercel projects that publish each push to their repos.

## Pictures for link previews

`images/share/` holds the pictures that show when a person shares the link of a tool. The pages of the tools use their full address, so a renamed file needs a change in that tool too.

## Tools that do not work

Seen on 30 December 2026:

- Stock Analysis gets no prices, because its helper server on Heroku answers with an error.
- Travel Assistant shows the map, but the AI chat answers with an error.
- Teaching Assistant shows an error at the start. The site that held its 3D teacher does not answer.
- Crowd Counter does not count people. The code guesses a number from the patterns in the photo, without an AI model.

## Live subdomains that the page leaves out

- `tqqq.infoicy.com` showed `#DIV/0!` in place of its signals on 30 December 2026.
- `qr.infoicy.com` and `map.infoicy.com` send visitors to other pages.
- `datafest.infoicy.com` holds the slides of a D3 workshop.
