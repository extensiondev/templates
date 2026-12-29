# Cleanup for YouTube

> Hides YouTube Shorts, the suggested videos sidebar and comments, with three switches in a popup.

A browser extension template with one job. Open the popup, flip a switch, and the page changes right away with no reload. The switches keep working as you move around YouTube, and your choices are saved in extension storage.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension runs only on `youtube.com` pages, where it adds a stylesheet and reads nothing from the page. It saves three on/off values in the browser's extension storage. It makes no network requests, so that data stays in the browser.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | Every YouTube CSS selector, grouped by switch. The only file to change when YouTube changes its markup. |
| `src/settings.ts` | The switches (label, hint, default) and the storage read, write and watch helpers. |
| `src/content/scripts.ts` | Turns the selectors into one stylesheet and sets a `data-clean-up-youtube` attribute on `<html>` listing the active switches. |
| `src/action/` | The popup: one switch per entry in `settings.ts`. |

Hiding is done in CSS, keyed off that one attribute. YouTube swaps page content without a full load, and a stylesheet keeps applying to whatever it renders next, so there is nothing to re-run on navigation. A switch writes to `chrome.storage.local`, the content script hears the change and updates the attribute.

## What to change first

The three things people most often change:

1. **What gets hidden.** Edit the lists in `src/selectors.ts`. For example, "Hide the sidebar" hides the suggested videos beside a video and keeps playlists and live chat. To hide the whole column, replace the `sidebar` list with `'ytd-watch-flexy #secondary'`. To hide the left navigation menu instead, use `'#guide'` and `'ytd-mini-guide-renderer'`.
2. **Which switches exist.** Add a key with its selectors to `src/selectors.ts`, then add the same key with a label, hint and default to `SWITCHES` in `src/settings.ts`. The popup and the content script pick it up, and TypeScript fails the build if the two files disagree.
3. **The defaults, name and look.** Each switch has an `on` default in `src/settings.ts`. The name and description live in `src/manifest.json`, the icons in `src/images/`, and the popup colors in `src/action/styles.css`.

## Known limits

- The Shorts menu entry is matched by its English title (`a[title="Shorts"]`). For another language, change that string in `src/selectors.ts`.
- The "Shorts" filter chip above search results stays, because it has no attribute a selector can match.
- The selectors use CSS `:has()`, so Firefox 127 or later is required (set in `src/manifest.json`).
- YouTube changes its markup often. When something reappears, inspect it and update `src/selectors.ts`.

## Commands

```bash
npm install
npm run dev                        # Chrome, reloads on every edit
npm run dev -- --browser=firefox
npm run dev -- --browser=edge
npm run build:chrome               # dist/chrome
npm run build:firefox              # dist/firefox
npm run build:edge                 # dist/edge
```

## Load it in your browser

1. Run `npm run build:chrome`. The finished extension is in `dist/chrome`.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Press **Load unpacked** and choose the `dist/chrome` folder.

In Edge, run `npm run build:edge`, open `edge://extensions` and choose `dist/edge`.

## Share it or publish it

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/clean-up-youtube) to start.

## License

MIT
