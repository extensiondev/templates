# Filters for Hacker News

> Mutes Hacker News stories by keyword or domain, highlights the ones you watch, and lets you collapse any top level comment thread.

A browser extension template with one job: make news.ycombinator.com show what you want to read. Add muted keywords, muted domains and watched keywords on the options page. Stories that match a muted entry disappear from the story lists, stories that match a watched keyword get a yellow highlight, and every top level comment thread gets a `[collapse thread]` button. The popup shows how many stories were hidden on the page you are on, with a button to show them again. Edit a list and every open Hacker News tab updates at once, with no reload.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension runs only on `https://news.ycombinator.com/*`. There it reads story titles, the site name Hacker News prints next to each title, the story links and the comment rows, all on your device. It saves your three lists in the browser's synced extension storage (`storage.sync`), so they follow you to the other browsers where you are signed in. It makes no network requests and loads no remote code. Its only permissions are `storage` and the `news.ycombinator.com` host.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | Every CSS selector the extension relies on in Hacker News markup: story rows, titles, site names, comment rows and their indent. The file to change when Hacker News changes its HTML. |
| `src/settings.ts` | The three lists, how a keyword or domain is cleaned up, and the `storage.sync` read, write and watch helpers. |
| `src/match.ts` | Decides whether a story is muted, watched or plain. Keywords match whole words without regard to case, and a domain covers its subdomains. |
| `src/content/` | Hides muted stories with their subtext row, highlights watched ones, adds the collapse button to each top level comment, and answers the popup. |
| `src/action/` | The popup: the hidden count for the current tab, the show again button and a summary of your lists. |
| `src/options/` | The options page: add and remove entries in each list. |

A muted entry wins over a watched one. Stories you show again from the popup stay faded so you can tell them apart, and they are hidden again on the next page load. A story's own page is never hidden, so a link from elsewhere still opens.

## What to change first

The three things people most often change:

1. **What gets matched.** `createMatcher` in `src/match.ts` takes the lists and a story's title and hosts. Match keywords as plain substrings instead of whole words, or add a list of muted users and read the `.hnuser` link in the subtext row. Add the new list name to `ListName` and `LIST_NAMES` in `src/settings.ts` and to `COPY` in `src/options/scripts.ts` and the options page shows it.
2. **How it looks.** The hidden, faded, highlighted and collapsed styles are in `src/content/styles.css`. The toggle labels are in `label` in `src/content/scripts.ts`. The popup and options colors live in their own `styles.css`.
3. **The name and icons.** The name and description live in `src/manifest.json` and the icons in `src/images/`.

## Known limits

- It reads the markup Hacker News serves today. If a selector in `src/selectors.ts` stops matching, stories show unfiltered until it is updated.
- Keyword matching uses whole words, so `AI` does not match "maintain", and a muted phrase must appear exactly as typed, apart from case.
- `storage.sync` holds about 100 KB in all and 8 KB per list, which is thousands of short entries.
- Pages that were open before the extension was installed need a reload.
- The collapse button is separate from Hacker News's own `[–]` link and does not remember its state between visits.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/hn-your-way) to start.

## License

MIT
