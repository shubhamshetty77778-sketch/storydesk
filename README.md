# Storydesk

A screenwriting app for phones and computers: https://shubhamshetty77778-sketch.github.io/storydesk/

The live app is the `docs/` folder. It has no build step: edit `docs/index.html` and commit.

- `docs/index.html`: the whole app (layout, styles and code)
- `docs/manifest.webmanifest`, `docs/icon-*.png`: name and icon used when it is installed
- `docs/sw.js`: lets it open without internet

Scripts are saved in the browser. After signing in with Google they are also saved to Firestore (Firebase project `storydesk-c4c06`) and appear on every device with the same account. The Firebase settings in `docs/index.html` identify the project and are not a password: the Firestore rules let each person open only `users/{their id}/projects`. Storyboard pictures stay on the device; the Storydesk backup file includes them.

`src/`, `index.html`, `package.json` and `vite.config.js` belong to the first version and are not used by the live app. Do not run `npm run build`: it would overwrite `docs/`.
