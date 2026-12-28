# Pull Request Helper

> Lists the changed files on a GitHub pull request and lets you mark each one as reviewed.

A browser extension template with one job. Open a pull request's Files changed tab on github.com and a small panel in the corner lists every changed file. Tick a file once you have read it; the progress bar and the count show how far through the review you are, and Go scrolls to a file's diff. Your ticks are saved per pull request, so they are still there when you come back, and the toolbar popup lists every pull request you have started reviewing with a link back to its files.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The content script runs only on `github.com`, and shows the panel only on pull request pages. It reads the file paths GitHub has drawn on the page and the owner, repository and number from the address. The reviewed list is saved in the browser's extension storage, one entry per pull request. It needs no GitHub token and makes no network requests, so nothing leaves the browser.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | The GitHub selectors and attributes that carry a changed file's path, and the pull request URL pattern. The only file to change when GitHub changes its markup. |
| `src/reviewed.ts` | Reads and writes the reviewed paths for one pull request in `chrome.storage.local`, and lists every pull request that has some. |
| `src/content/scripts.ts` | Finds the changed files, draws the panel and keeps it in step as GitHub loads more diffs or moves to another page. |
| `src/content/styles.css` | The panel's look, every rule scoped under `#pull-request-helper` so it cannot restyle GitHub. |
| `src/action/` | The toolbar popup: each pull request with reviewed files, how many, and a link to its Files changed tab. It updates while open. |

GitHub moves between pages without a full load and draws long diffs in parts, so the content script watches the page and re-reads the file list at most twice a second. The list is stored under `reviewed:<owner>/<repo>#<number>`.

## What to change first

The three things people most often change:

1. **Mark files from GitHub's own checkbox.** GitHub has a "Viewed" checkbox on each file. Listen for its change in `src/content/scripts.ts` and add or remove the path, so both stay in step.
2. **Group files by folder.** Split each path on `/` in `render` and draw a heading per folder, or sort test files to the end.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the panel colors in `src/content/styles.css`.

## Known limits

- Files appear once GitHub has drawn them. On a very large pull request, scroll to load the rest and the list grows.
- The panel reads paths from the attributes listed in `src/selectors.ts`. When GitHub changes its markup and the list stays empty, inspect a file header and add its attribute there.
- Ticks are kept per browser. They are not shared with GitHub or with your other devices.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/pull-request-helper) to start.

## License

MIT
