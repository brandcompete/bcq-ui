# Idea: privacy policy and imprint for the docs site

Status: **open**, noted on 2026-12-29. The docs site has neither a privacy policy nor an imprint (Impressum); a public site of a German company normally needs both. Not tied to a release. The wording and the decision belong to whoever handles legal matters at brandcompete.

## What to do

- Check whether the policy and imprint of the company's main website can cover this site; if so, link both in the sidebar footer, reachable from every page.
- Have them check that the policy covers the outside services and the browser storage below.
- Optional, to need less text: demos that ask an outside service only after a click ("Load data"), images and maps served from the site itself.

## Outside services in the code

Found by searching for the addresses. Still to check in the browser's network tab: which are contacted on page load, which on scrolling and which after a click. Each one sees the visitor's IP address.

| Service | Where |
|---|---|
| Opendatasoft | data table: the server-side demo, once it is scrolled into view; the query includes typed search text |
| cdn.jsdelivr.net | svg map (`src/helpers/svg-maps.js`), flag icons (`src/helpers/flag-icons.js`) |
| picsum.photos | images of the data table's second data source and of other demos |
| youtube.com | video page (`vid`) |
| open-meteo.com | autocomplete, async form: typed text may be sent |
| dummyjson.com | autocomplete, mention: typed text may be sent |
| earthquake.usgs.gov | pull to refresh |
| api.npmjs.org | about: npm downloads |
| api.github.com | about: contributors |
| StackBlitz | "Open in StackBlitz" buttons of the runnable examples |

The runnable examples (`public/examples/`) use some of these too, but run in StackBlitz, not on the site.

## Stored in the browser

- `localStorage`: site settings through `src/mixins/methods.js`, the theme (`<bc-theme-toggle>`), and the visible columns of the data table demo if `storage-key` is switched on.
- `sessionStorage`: a flag against reload loops after a deployment (`src/helpers/router.js`).
- No cookies or analytics scripts found in the code; the web server's logs are not covered by this search.
