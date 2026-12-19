# Followcheck
Private Instagram follower comparison. React 18, TypeScript, Vite, Tailwind CSS and JSZip.

## Run locally
Install Node.js 22 or newer, then:

```sh
npm install
npm run dev
```
Open the local URL Vite prints. `npm run build` creates `dist/`; `npm run preview` serves the production build. `npm test` runs the parser and comparison tests with Node 22's TypeScript stripping.

## Import
In Instagram Accounts Center, request an export to your device, select Followers and following, JSON format, All time. Import the ZIP or select all `followers_*.json` files and `following.json` together. Files from the same relationship category in one import are merged; importing that category again replaces its previous data. Always select all split files in one operation and use the same export snapshot. Empty valid lists are supported. HTML exports are not supported.

The application normalizes and deduplicates usernames, computes set differences and intersections, offers search, sort, pagination, profile links and CSV export of the currently filtered category. Profile links open Instagram only when clicked. Data is held in memory, not uploaded or persisted. Do not commit personal exports. The app is unofficial and results reflect the export date, not live data. No automatic unfollowing.

Limits: 100 MB per input file and 100 million characters of extracted relationship JSON; only use trusted Instagram archives. The browser may run out of memory on unusually large compressed files. A missing or incomplete split export cannot always be detected, so check all parts before importing. Menu labels and export schemas may change.
