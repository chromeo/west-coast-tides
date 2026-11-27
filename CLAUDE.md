# West Coast Tides — notes for Claude

A tide prediction app: one HTML page, no framework, no server. See README.md.

- Edit `page.html`, `tide.js` or the colors in `build.py`, then run `python3 build.py`. It writes
  `west-coast-tides.html` (the claude.ai artifact copy) and `docs/` (the GitHub Pages site).
- GitHub Pages serves `docs/` on `main`: https://chromeo.github.io/west-coast-tides/. Pushing to
  `main` deploys it (free; this repo is not on Netlify). Commit the rebuilt `docs/` with the source.
- `docs/sw.js` caches the app for offline use; its cache name changes every build so installed
  copies pick up new versions on the next launch with a connection.
- After changing `tide.js`, run `node tools/check.js 9414290 9447130` and compare with NOAA.
- Artifact copy: https://claude.ai/artifact/Tf4Y33ZGRzgvHLQyg98cXo (publish `west-coast-tides.html`
  to that URL).
