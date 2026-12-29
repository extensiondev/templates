# Reading trail for Wikipedia

> A side panel that draws the trail of pages you followed while reading, as a tree you can click to jump back.

A browser extension template with one job. Click the toolbar button and a panel opens beside the page. As you read, every link you follow adds a branch to a tree: the page you came from on top, the pages you opened from it below, including links you opened in new tabs. Click any page in the tree to jump back to it, or to reopen it if its tab is closed. "Pause recording" stops it and "New trail" starts over.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension records the address of every web page a tab loads, the page's title, and which page or tab it came from, using `webNavigation` and `tabs`. It records only `http` and `https` pages, and nothing while "Pause recording" is on. It never reads the content of a page, has no content script and makes no network requests.

The trail is saved in the browser's extension storage (`storage.local`, never synced), capped at the last 300 pages. "New trail" deletes it.

## How it works

| File | What it does |
| --- | --- |
| `src/background.ts` | Builds the trail: a followed link becomes a child of the page it was on, a link opened in a new tab a child of the page that opened it, and a typed address a new root. Back, forward and opening a page already in the tree move to that page instead of adding it again. |
| `src/trail.ts` | The shape of the trail in `storage.local` and the 300 page cap. |
| `src/sidebar/` | The panel: the tree, the pause switch and "New trail". Clicking a page focuses its open tab or opens it again. |

## What to change first

The three things people most often change:

1. **What starts a branch.** `FOLLOWED` in `src/background.ts` lists the transition types that count as following a link. Add `auto_bookmark` to branch from bookmarks too, or record only some sites by checking `details.url` there.
2. **How long the trail is.** `MAX_NODES` in `src/trail.ts` caps the trail at 300 pages. Clear it every day, or keep one trail per window, by changing what `readTrail` and `writeTrail` store.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the tree's look in `src/sidebar/styles.css`.

## Known limits

- Pages a site loads without a new navigation, such as some single page apps, show as one page.
- A tab restored after a browser restart starts a new branch, because the browser gives it a new tab id.
- The panel shows titles once a page has finished loading; until then it shows the address.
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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/reading-trail) to start.

## License

MIT
