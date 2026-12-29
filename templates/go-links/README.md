# Make go links

> Opens short go links from the address bar: type go and a name, and the new tab page lists, searches and edits your links.

A browser extension template with one job. Give a link a short name on the new tab page, then type `go`, a space and that name in the address bar and press Enter to open it. Anything after a slash is added to the link's address, so `go docs/api` opens the docs link's `/api` page. The address bar suggests names as you type, and a name that does not exist yet opens a new tab ready to add it. Export the list as a JSON file to share it with a team, and import theirs.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads nothing from your pages and has no content script. It sees only what you type in the address bar after the `go` keyword, to match it against your link names. It makes no network requests; a link opens like any address you type.

Links are saved in the browser's extension storage (`storage.sync`), so they follow you to other browsers where you are signed in. Delete removes a link everywhere. A name you typed that has no link yet is held in `storage.local` until the new tab page opens to add it. Export writes a file only when you press it.

## How it works

| File | What it does |
| --- | --- |
| `src/links.ts` | Reads, saves and deletes links in `storage.sync`, one item per link, and turns a typed name into an address. |
| `src/background.ts` | The address bar keyword: suggestions as you type and opening the link, or the new tab page to add one. |
| `src/newtab/` | The new tab page: search, the add form, the list, and export and import. |

## What to change first

The three things people most often change:

1. **The keyword.** `omnibox.keyword` in `src/manifest.json` is `go`. Change it to your team's word, for example `to` or `ln`.
2. **How a name becomes an address.** `resolve` in `src/links.ts` adds anything after a slash to the link. Replace a `%s` in the link instead, for links like a ticket search.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/` and the page's look in `src/newtab/styles.css`.

## Known limits

- Chrome and Edge need the keyword, a space or Tab, then the name. Typing `go/docs` with a slash searches the web instead.
- `storage.sync` holds about 100 KB and 512 links. Keep large shared lists in a file and import them.
- A browser allows one new tab page; installing this one replaces any other.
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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/go-links) to start.

## License

MIT
