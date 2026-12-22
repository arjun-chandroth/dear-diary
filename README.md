# Dear Diary

A pastel scrapbook-style journal and personal planner with tasks, habits, goals, calendars, notes and customizable widgets.

## Run locally

Install Node.js 20 or newer, then run

```sh
npm install
npm run build
npm test
npx http-server . 
```

Any static file server can serve the project root. Open the address printed by the server.

## Project layout

- `src/` contains the ordered JavaScript source sections and stylesheet.
- `assets/` contains local illustration fallbacks.
- `build.mjs` combines the source sections into `app.js` and copies the stylesheet.
- `index.html`, `app.js` and `styles.css` are ready to publish on a static host.

The source sections share the original browser scope. Their numeric prefixes determine build order. Run the build after editing source files.

## Storage

The standalone app stores entries in the current browser. Export backups from Settings before changing browsers or clearing site data. Voice recordings use browser storage where supported. The original optional Claude integration is available only when its host provides it.

The original HTML referenced bundled images that were unavailable with the file. Local illustrations fill those positions. You can upload a personal photo in the app.

## Deployment

Publish the repository root with GitHub Pages or another static host. No server-side application is required. Google Fonts are optional and fall back to system fonts when unavailable.
