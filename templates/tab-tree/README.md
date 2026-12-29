# See tabs as a tree

> A side panel that lists the window's tabs as a tree, each tab under the tab that opened it, with click to switch and close.

A browser extension template with one job. Click the toolbar button and a panel opens beside the page with the window's tabs as a tree: every tab you opened from a link sits under the tab it came from. Click a tab to switch to it, fold a branch with its arrow, and press × to close a tab together with the tabs it opened. The tree follows every tab you open, close or move.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads the title, address, favicon and opener of the tabs in the current window through `tabs`, only to draw the tree. It never reads the content of a page, has no content script and makes no network requests; favicons load from the addresses the browser already holds.

The only thing it saves is which branches you folded, in the browser's extension storage (`storage.local`, never synced).

## How it works

| File | What it does |
| --- | --- |
| `src/tree.ts` | Builds the tree from each tab's `openerTabId` and lists a tab's descendants for closing. |
| `src/sidebar/` | The panel: the tree, the fold arrows, switching on click and closing a branch. It redraws on every tab event. |
| `src/background.ts` | Opens the panel from the toolbar button: the side panel on Chrome and Edge, the sidebar on Firefox. |

## What to change first

The three things people most often change:

1. **What a row shows.** `row` in `src/sidebar/scripts.ts` draws the favicon, the title and the close button. Add the site name, an audio icon from `tab.audible` or a pinned mark from `tab.pinned` there.
2. **What closing does.** The close button removes the tab and `descendants(node)`. Close only the tab itself, or move its children up, by changing that one call.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the tree's look in `src/sidebar/styles.css`.

## Known limits

- The browser forgets which tab opened which after a restart, so restored tabs show as one flat list.
- A tab you open by typing an address, or from a bookmark, has no opener and starts a new root.
- The tree shows the current window only.
- Firefox requires version 127 or later.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/tab-tree) to start.

## License

MIT
