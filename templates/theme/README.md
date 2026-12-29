<a href="https://extension.js.org" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/Powered%20by%20%7C%20Extension.js-0065e6" alt="Powered by Extension.js" align="right" /></a>

# Paint your browser

> A starter browser theme for Chrome, Edge and Firefox. A theme runs no code: `src/manifest.json` holds its colors, once as `chromium:theme` (RGB arrays) and once as `firefox:theme` (CSS colors).

## Commands

### dev

Run the extension in development mode. Target a browser with `--browser`:

```bash
npm run dev
npm run dev -- --browser=firefox
npm run dev -- --browser=edge
```

### build

Build for production. Convenience scripts target each browser:

```bash
npm run build           # Chromium (default)
npm run build:firefox
npm run build:edge
```

### preview

Preview the production build in the browser:

```bash
npm run preview
```

## What to change first

The starter colors are a deep blue frame over a light blue toolbar and new tab, so you can see which key paints which part. Change the colors under `chromium:theme` and `firefox:theme` together, keeping the two in step. Set `toolbar_text` and `tab_text` yourself: when they are left out, Chrome derives them and the result can be hard to read. To preview the colors as you pick them, open the theme in https://themes.extension.dev.

## Load it in your browser

1. Run `npm run build -- --browser=chrome`. The finished theme is in `dist/chrome`.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Press **Load unpacked** and choose the `dist/chrome` folder.

In Edge, run `npm run build:edge`, open `edge://extensions` and choose `dist/edge`.

## Share it or publish it

[extension.dev](https://www.extension.dev) builds the theme for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/theme) to start.

## Learn more

[Extension.js docs](https://extension.js.org).
