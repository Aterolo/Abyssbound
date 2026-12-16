# World Wanderer — Mapillary Edition

A browser-based geography guessing game. It uses Mapillary's Graph API to discover public street-level images and MapillaryJS to display the selected image. OpenStreetMap supplies the interactive guessing map.

## Run it
Open `index.html` in a modern browser while connected to the internet. Because the game calls external APIs and loads map tiles, it is not an offline game.

## Set up Mapillary
1. Visit https://www.mapillary.com/developer and sign in.
2. Create/register an application and obtain an access token according to Mapillary's current developer instructions.
3. Open the game and choose **SET UP TOKEN**.
4. Paste the token. It is stored in this browser's local storage only and is not committed to this repository.

Do not commit a personal token to a public repository. If you publish/host the game for other players, review Mapillary's current developer terms and use an appropriate token/authentication arrangement. Do not treat a browser-stored token as a secret.

## Game modes
Global, United States, Canada, Popular Countries, plus individual countries represented in the location seed list. The game samples city areas, then queries Mapillary for public imagery near a sampled coordinate. Contributor coverage is uneven; a given area may not return imagery. This is a practical prototype, not a guarantee of random road coverage across every country.

## Providers and attribution
- Street-level images and image metadata: Mapillary, subject to Mapillary's terms and applicable creator attribution requirements.
- Guessing map tiles: OpenStreetMap contributors. Attribution is displayed on the map.

The game requests image metadata as rounds are played. It does not package, scrape, bulk-download, or redistribute a street-imagery archive.

## Scoring
Five rounds, up to 5,000 points per round. Best score is stored locally in the browser.

## Limitations
- Requires internet and a valid Mapillary access token.
- Coverage varies by region.
- City-area seed points are used to find nearby photos; country boundaries are not polygon-filtered, so a photo near a border could fall outside the selected country.
