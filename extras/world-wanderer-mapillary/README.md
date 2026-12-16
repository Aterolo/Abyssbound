# World Wanderer — Mapillary Edition

A browser-based geography guessing game using Mapillary street-level imagery and an OpenStreetMap guessing map.

## Blob-tab support
The game is packaged as a **single self-contained `index.html`**. Its CSS and game JavaScript are embedded directly, so it does not depend on relative file paths that fail when an HTML previewer opens the file through a `blob:` URL. MapillaryJS, Leaflet, their stylesheets, Mapillary's API, and OpenStreetMap tiles still load from the internet.

Open this `index.html` in your blob-tab previewer or a normal browser. Internet access is required. Some previewers impose their own network restrictions; if a previewer blocks external requests, the game cannot bypass that restriction.

## Set up Mapillary
1. Visit https://www.mapillary.com/dashboard/developers and sign in.
2. Register an application and obtain its client access token.
3. Open the game and choose **SET UP TOKEN**.
4. Paste the token. It is stored locally when browser storage is available. In a restricted preview context, temporary in-memory storage is used instead, so you may need to enter the token again after reloading.

Do not commit a personal token to a public repository. A browser-side token is visible to the person using the game; do not treat it as a server-side secret.

## Game modes
Global, United States, Canada, Popular Countries, plus individual countries represented in the location seed list. The game samples city areas, then queries Mapillary for public imagery near a sampled coordinate. Contributor coverage is uneven.

## Providers and attribution
- Street-level images and image metadata: Mapillary, subject to Mapillary's terms and applicable creator attribution requirements.
- Guessing map tiles: OpenStreetMap contributors. Attribution is displayed on the map.

## Scoring
Five rounds, up to 5,000 points per round. Best score is stored locally when browser storage is available.

## Limitations
- Requires internet and a valid Mapillary access token.
- Coverage varies by region.
- City-area seed points are used; country boundaries are not polygon-filtered.
- Blob-tab operation depends on the previewer's support for external network requests and the browser's CORS handling.
