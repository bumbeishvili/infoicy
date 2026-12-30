# infoicy

The first page of https://infoicy.com, with links to the tools on its subdomains.

## Add or change a tool

1. Edit `_data/tools.yml`. Each tool has a name, an address, a picture and one sentence. `works: true` shows the tag "Works", and `works: false` shows "Not working".
2. Put a picture of 800 x 500 pixels into `images/`.
3. Push to `main`. GitHub Pages builds the page with Jekyll and publishes it.

`index.html` holds the layout and the styles. When the look of the page changes, `social-share.png` needs a new picture too. It shows when a person shares the link.

## Visitor numbers

Each tool can show how many people visited it. The numbers come from Google Analytics.

- `.github/workflows/visitors.yml` runs once a day. It writes the numbers to `_data/visitors.json` and publishes the page.
- `scripts/update-visitors.mjs` reads every Analytics property that the service account can see.
- The secret `GOOGLE_ANALYTICS_KEY` of this repo holds the JSON key of that service account. Its email needs the Viewer role in Google Analytics.
- A tool without a number shows none. These sites have no counter yet: HDR Merger, Green Diamond, Model Trainer, crossfilter-charts, Math Worksheet and Investment Calculator.

The workflow is off until the secret exists. To turn it on, run `gh workflow enable visitors.yml` and then `gh workflow run visitors.yml`.

## Tools that do not work

Seen on 30 December 2026:

- Stock Analysis gets no prices, because its helper server on Heroku answers with an error.
- Travel Assistant shows the map, but the AI chat answers with an error.
- Teaching Assistant shows an error at the start. The site that held its 3D teacher does not answer.
- Crowd Counter does not work. The owner reported it, and the reason is not known.

## Live subdomains that the page leaves out

- `tqqq.infoicy.com` showed `#DIV/0!` in place of its signals on 30 December 2026.
- `qr.infoicy.com` and `map.infoicy.com` send visitors to other pages.
- `datafest.infoicy.com` holds the slides of a D3 workshop.
