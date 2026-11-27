# West Coast Tides

Tide predictions for 26 NOAA stations from Puget Sound to San Diego, computed in the browser
from NOAA CO-OPS harmonic constants (Schureman method). One self-contained HTML page.

App (installable, works offline): https://chromeo.github.io/west-coast-tides/

Also on claude.ai: https://claude.ai/artifact/Tf4Y33ZGRzgvHLQyg98cXo

- `page.html`: the page source, with placeholders for the palettes, data and tide code.
- `tide.js`: the prediction math (also loads in Node for checks).
- `data/puget-sound-stations.md`: every NOAA tide station in Puget Sound and the San Juans.
- `data/stations.json`: station harmonic constants and datums from NOAA.
- `build.py`: makes `west-coast-tides.html` and the `docs/` site (GitHub Pages) and holds the colors (Pacific Deep, light and dark). Run `python3 build.py`.
- `sw.template.js`: the offline service worker; the build stamps its cache name.
- `tools/make_icons.py`: draws the app icons into `docs/icons/`.
- `tools/fetch.py`: re-downloads station data from NOAA (run from this folder).
- `tools/check.js`: compares against NOAA's December 2026 predictions in `data/noaa-check/`.
  Run `node tools/check.js 9414290 9447130`.

## Installing

- Chrome or Edge (Mac/PC): open the site and click the install icon in the address bar.
- iPhone: open it in Safari, then Share → Add to Home Screen.
