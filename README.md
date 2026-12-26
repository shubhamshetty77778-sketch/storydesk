# Storydesk

A screenwriting app for phones and computers: https://shubhamshetty77778-sketch.github.io/storydesk/

The live app is the `docs/` folder. It has no build step: edit `docs/index.html` and commit.

- `docs/index.html`: the whole app (layout, styles and code)
- `docs/manifest.webmanifest`, `docs/icon-*.png`: name and icon used when it is installed
- `docs/sw.js`: lets it open without internet

Scripts are saved in the browser on each device. Use Export, then Storydesk backup, to keep a copy.

`src/`, `index.html`, `package.json` and `vite.config.js` belong to the first version and are not used by the live app. Do not run `npm run build`: it would overwrite `docs/`.
