# Quiet mode for YouTube

> Hides YouTube Shorts, the suggested videos and comments, with a switch for each in a popup.

A browser extension template with one job. Open the popup, flip a switch, and the page changes right away with no reload. The switches keep working as you move around YouTube, and your choices are saved in extension storage.

Every file is one the browser loads as it is, on Manifest V3 for Chrome, Firefox and Edge. There is nothing to install and no build step, so you can change it from a chat and load the `src` folder straight away.

## What it can read

The extension runs only on `youtube.com` pages, where it adds a stylesheet and reads nothing from the page. It saves three on/off values in the browser's extension storage. It makes no network requests, so that data stays in the browser.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.js` | Every YouTube CSS selector, grouped by switch. The only file to change when YouTube changes its markup. |
| `src/settings.js` | The switches (label, hint, default) and the storage read, write and watch helpers, shared by the popup and the page script. |
| `src/content/scripts.js` | Turns the selectors into one stylesheet and sets a `data-quiet-youtube` attribute on `<html>` listing the active switches. |
| `src/action/` | The popup: one switch per entry in `settings.js`. |

Hiding is done in CSS, keyed off that one attribute. YouTube swaps page content without a full load, and a stylesheet keeps applying to whatever it renders next, so there is nothing to re-run on navigation. A switch writes to `chrome.storage.local`, the page script hears the change and updates the attribute.

The manifest loads `selectors.js` and `settings.js` before `content/scripts.js`, and the popup page loads `settings.js` before its own script. Each shared file puts what it offers on `globalThis`, so the files need no import step.

## What to change first

The three things people most often change:

1. **What gets hidden.** Edit the lists in `src/selectors.js`. For example, "Hide the sidebar" hides the suggested videos beside a video and keeps playlists and live chat. To hide the whole column, replace the `sidebar` list with `'ytd-watch-flexy #secondary'`. To hide the left navigation menu instead, use `'#guide'` and `'ytd-mini-guide-renderer'`.
2. **Which switches exist.** Add a key with its selectors to `src/selectors.js`, then add the same key with a label, hint and default to `SWITCHES` in `src/settings.js`. The popup and the page script pick it up.
3. **The defaults, name and look.** Each switch has an `on` default in `src/settings.js`. The name and description live in `src/manifest.json`, the icons in `src/images/`, and the popup colors in `src/action/styles.css`.

## Known limits

- The Shorts menu entry is matched by its English title (`a[title="Shorts"]`). For another language, change that string in `src/selectors.js`.
- The "Shorts" filter chip above search results stays, because it has no attribute a selector can match.
- The selectors use CSS `:has()`, so Firefox 127 or later is required (set in `src/manifest.json`).
- YouTube changes its markup often. When something reappears, inspect it and update `src/selectors.js`.

## Load it in your browser

1. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
2. Press **Load unpacked** and choose the `src` folder.

In Edge, open `edge://extensions` and do the same. In Firefox, open `about:debugging#/runtime/this-firefox`, press **Load Temporary Add-on** and choose `src/manifest.json`.

To have the browser reload on every edit, run `npx extension dev` from this folder, or `npx extension dev --browser=firefox`.

## Share it or publish it

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/quiet-youtube) to start.

## License

MIT
