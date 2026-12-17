# West Coast Tides — notes for Claude

A tide prediction app: one HTML page, no framework, no server. See README.md.

- Edit `page.html`, `tide.js` or the colors in `build.py`, then run `python3 build.py`. It writes
  `west-coast-tides.html` (the claude.ai artifact copy) and `docs/` (the GitHub Pages site).
- GitHub Pages serves `docs/` on `main`: https://chromeo.github.io/west-coast-tides/. Pushing to
  `main` deploys it (free; this repo is not on Netlify). Commit the rebuilt `docs/` with the source.
- `docs/sw.js` caches the app for offline use; its cache name changes every build so installed
  copies pick up new versions on the next launch with a connection.
- After changing `tide.js`, run `node tools/check.js 9414290 9447130` and `node tools/check_sub.js`
  and compare with NOAA.
- Added stations live in the browser's localStorage (`tide-mine`; the favorite is `tide-fav`), downloaded from NOAA's mdapi
  (CORS is open). Sync between devices is a pasted link (`#s=` IDs, `*` marks the favorite), not
  a server: on iPhone a home-screen app has its own storage, separate from Safari. The claude.ai copy is built with `CAN_ADD = false` since it can't reach NOAA.
- Sharing links always point at the GitHub Pages app (`APP_URL`), even from the claude.ai copy:
  `#s=` stations, `#d=<id>,<yyyy-mm-dd>` a day at a station. Keep both readable by older links.
  The install card shows only where the page has a manifest (the docs/ site). `vendor/qrcode.min.js`
  is inlined by `build.py` at `/*QR*/`.
- Artifact copy: https://claude.ai/artifact/Tf4Y33ZGRzgvHLQyg98cXo (publish `west-coast-tides.html`
  to that URL).
