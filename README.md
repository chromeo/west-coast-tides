# West Coast Tides

Tide predictions computed on the device from NOAA CO-OPS harmonic constants (Schureman method).
26 West Coast stations are built in; in the app version, **Add a station** downloads any of
NOAA's 3,065 US tide stations (Alaska, Hawaii, Atlantic, Gulf, islands) and keeps it for offline use.
Subordinate stations (like Bellingham) are predicted from their reference station with NOAA's time
and height corrections, and each station shows times in its own time zone.

The star next to the station picker makes a station the favorite: it opens first and heads the
list. **Copy my stations** (in the Add a station panel) copies a link carrying the saved station IDs
and the favorite (`#s=*9447130,9449211`); pasting it into the app on another device, or opening it,
downloads those stations there. It adds stations and never removes any.

App (installable, works offline): https://chromeo.github.io/west-coast-tides/

Also on claude.ai: https://claude.ai/artifact/Tf4Y33ZGRzgvHLQyg98cXo

- `page.html`: the page source, with placeholders for the palettes, data and tide code.
- `tide.js`: the prediction math (also loads in Node for checks).
- `data/puget-sound-stations.md`: every NOAA tide station in Puget Sound and the San Juans.
- `data/stations.json`: station harmonic constants and datums from NOAA.
- `build.py`: makes `west-coast-tides.html` and the `docs/` site (GitHub Pages) and holds the colors (Pacific Deep, light and dark). Run `python3 build.py`.
- `sw.template.js`: the offline service worker; the build stamps its cache name.
- `tools/make_icons.py`: draws the app icons into `docs/icons/`.
- `data/catalog.json`: NOAA's US tide stations for the Add a station search (`tools/fetch_catalog.py`).
- `tools/check_sub.py` + `tools/check_sub.js`: check subordinate-station predictions against NOAA.
- `tools/fetch.py`: re-downloads station data from NOAA (run from this folder).
- `tools/check.js`: compares against NOAA's December 2026 predictions in `data/noaa-check/`.
  Run `node tools/check.js 9414290 9447130`.

## Installing

- Chrome or Edge (Mac/PC): open the site and click the install icon in the address bar.
- iPhone: open it in Safari, then Share → Add to Home Screen.
