# Count your tabs

> Shows how many tabs are open in the current window on the toolbar button, with the count in a small popup.

A browser extension template with one job. The number on the toolbar button is the number of tabs in the window you are using, and it changes as you open, close or move tabs and switch windows. Click the button for the same count in large type, with the total across all your windows under it.

Every file is one the browser loads as it is, on Manifest V3 for Chrome, Firefox and Edge. There is nothing to install and no build step, so you can change it from a chat and load the `src` folder straight away.

## What it can read

The extension asks for no permissions. It counts your tabs and never reads their addresses, titles or contents. It saves nothing and makes no network requests.

## How it works

| File | What it does |
| --- | --- |
| `src/background.js` | Counts the tabs in the last focused window and writes the number on the toolbar button whenever a tab opens, closes or moves, or another window takes focus. |
| `src/action/` | The popup: the count for this window and the total for all windows. |

The manifest names `background.js` both as a service worker, which Chrome and Edge run, and as a background script, which Firefox runs.

## What to change first

The three things people most often change:

1. **The badge color.** Change `BADGE_COLOR` in `src/background.js`, or pick a color from the count, such as red past 20 tabs.
2. **What gets counted.** Change the `chrome.tabs.query` filter in `src/background.js`: `{}` counts every window, and `{lastFocusedWindow: true, pinned: false}` leaves pinned tabs out.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the popup colors in `src/action/styles.css`.

## Known limits

- The badge has room for about four characters, so a count over 9999 is cut off.
- The badge shows one number for the whole browser: the count for the window that had focus last.

## Load it in your browser

1. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
2. Press **Load unpacked** and choose the `src` folder.

In Edge, open `edge://extensions` and do the same. In Firefox, open `about:debugging#/runtime/this-firefox`, press **Load Temporary Add-on** and choose `src/manifest.json`.

To have the browser reload on every edit, run `npx extension dev` from this folder, or `npx extension dev --browser=firefox`.

## Share it or publish it

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/tab-counter) to start.

## License

MIT
