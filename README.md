# Storydesk — editable screenwriting studio

This is a recreated, editable React + Vite project intended as a starting point for your own screenwriting website. It is **not recovered original Storydesk source code**.

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Extract the ZIP.
2. Open the `storydesk-source` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Build for deployment

```bash
npm run build
npm run preview
```

The production site is generated in the `docs/` folder, which GitHub Pages serves (Settings > Pages > Deploy from a branch > `main` > `/docs`). Run the build and push `docs/` after each change. You can deploy it to Vercel by importing the project folder/repository. Vercel's framework preset should detect Vite automatically.

## What's included
- Overview dashboard and project notes
- Screenplay editor with scene navigation
- Scene manager (add, edit, search, delete)
- Character profiles
- Shot list
- Eight-beat story circle
- Automatic browser-local saving using `localStorage`
- Export screenplay as `.txt`
- Export the complete project as `.json`
- Restore a project from a `.json` backup
- Print the whole screenplay (title page, then every scene) or use the browser's **Save as PDF** option

## Where to edit
- `src/App.jsx` — app layout, components, data and functionality
- `src/styles.css` — all visual styling and responsive layouts
- `src/main.jsx` — React entry point
- `index.html` — page title and metadata

## Data and privacy
The app currently saves project data in the current browser on the current device. It does not use a server or cloud sync. Use **Backup** to download a JSON copy regularly. Clearing browser site data can remove the locally saved project.

## Customising
- Change colours in the `:root` section at the top of `src/styles.css`.
- Change the starter project in the `starter` object in `src/App.jsx`.
- Add pages by creating React components in `src/` and adding navigation entries.
- Replace the sample title and content with your own.
