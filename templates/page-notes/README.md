# Notes for any page

> A side panel that keeps a note for the page you are on and one for the whole site, with a count on the toolbar button.

A browser extension template with one job. Click the toolbar button and a panel opens beside the page with two notes: one for this page and one for every page on the site. Notes save as you type and come back when you return. The toolbar button shows how many notes the current page has, and the panel lists the other pages on the site that have one. The panel follows the tab you are on.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads the address and title of the active tab through `tabs`, to know which notes to show and to count them on the toolbar button. It never reads the content of a page, has no content script and makes no network requests.

Notes are saved in the browser's extension storage (`storage.local`, never synced), keyed by the page address without its query and fragment, or by the site's host name. Emptying a note deletes it.

## How it works

| File | What it does |
| --- | --- |
| `src/notes.ts` | Turns an address into a page key and a site key, and reads, saves and counts notes in `storage.local`. |
| `src/background.ts` | Opens the panel from the toolbar button and keeps the count on the button current for every tab. |
| `src/sidebar/` | The panel: the page note, the site note and the other pages of the site with notes. It saves 400 ms after you stop typing. |

## What to change first

The three things people most often change:

1. **What counts as the same page.** `keysFor` in `src/notes.ts` keys a page by its origin and path. Keep the query too for sites that put the page in it, or key the site note by the domain without subdomains.
2. **What is saved with a note.** The `Note` type keeps the text, title, address and time. Add tags or a color there and show them in `src/sidebar/scripts.ts`.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, the badge color in `src/background.ts` and the panel's look in `src/sidebar/styles.css`.

## Known limits

- Notes stay on this device. Switching `storage.local` to `storage.sync` shares them across signed-in browsers, within that area's size limits.
- Browser pages such as settings and new tab pages cannot have notes.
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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/page-notes) to start.

## License

MIT
