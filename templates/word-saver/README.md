# Save words you read

> Saves a word you select on any page with its sentence, and lists your words in a popup with search, CSV export and delete.

A browser extension template with one job. Select a word while you read and a small Save button appears beside it, or right-click and choose "Save to Word Saver". The word is kept with the sentence it came from and the page it was on. The popup lists every word, newest first, with search, delete and an export to CSV for flashcard apps and spreadsheets.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension runs a small script on every page so it can show the Save button. That script reads only your current selection and, when you save, the sentence around it. It saves the word, the sentence, the page title and address in the browser's extension storage (`storage.local`, never synced). It makes no network requests and loads no remote code, so your words stay in the browser.

## How it works

| File | What it does |
| --- | --- |
| `src/words.ts` | The saved word shape, what counts as a word, and the storage read, save, delete and CSV helpers. |
| `src/sentence.ts` | Finds the sentence around a selection inside its paragraph, list item or cell. |
| `src/content/scripts.ts` | Shows the Save button under a selected word, in a closed shadow root so page styles cannot reach it, and answers the context menu's request for the sentence. |
| `src/background.ts` | The "Save to Word Saver" context menu item. |
| `src/action/` | The popup: search, the word list with delete, and Export CSV. |

## What to change first

The three things people most often change:

1. **What gets saved.** Add a field to `SavedWord` in `src/words.ts`, such as a definition or a tag, fill it in `saveWord`, and add a column in `toCsv`. `isWord` decides what selection counts as a word: allow short phrases by letting it accept spaces.
2. **Where it runs.** Change `matches` in `src/manifest.json` to the sites you read, for example `"https://*.wikipedia.org/*"`, or remove the content script to save from the context menu only.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, the Save button style in `src/content/scripts.ts` and the popup colors in `src/action/styles.css`.

## Known limits

- Sentences are split at `.`, `!` and `?`, so abbreviations such as "e.g." can cut a sentence short.
- Pages that were open before the extension was installed need a reload to show the Save button. The context menu works at once.
- Browser pages such as `chrome://` and the store pages do not run extension scripts.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/word-saver) to start.

## License

MIT
