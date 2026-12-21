# Gmail Quick Replies

> Adds a Quick replies button to Gmail's reply box that inserts your saved snippets at the cursor.

A browser extension template with one job. Every reply and new message box in Gmail gets a "Quick replies" button next to Send. Press it, pick a snippet, and its text goes in where your cursor was, as if you had typed it, so undo works. Snippets are managed on the options page and sync to the browsers where you are signed in.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension runs only on `mail.google.com`. There it looks for reply boxes and their toolbars, and tracks where your cursor is inside a reply box so it knows where to insert. It does not read your messages, your inbox or the text you type, and it makes no network requests. Your snippets are saved in `chrome.storage.sync`, which the browser syncs to your other signed-in browsers. Its only permission is `storage`.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | The Gmail selectors: the toolbar row, the Send cell and the message body. The only file to change when Gmail changes its markup. |
| `src/snippets.ts` | The snippet type, the two starter snippets, and the storage read, write, delete and watch helpers. |
| `src/content/scripts.ts` | Watches Gmail for reply toolbars, adds the button and its menu, remembers the cursor in each message body and inserts the picked snippet there. |
| `src/background.ts` | Saves the starter snippets on install and opens the options page from the menu's "Manage snippets" item. |
| `src/options/` | The options page: add, edit and delete snippets. |
| `stand-in/index.html` | A stand-in page that copies the parts of a Gmail reply box the selectors match, so the extension.dev preview can show the button with no Gmail login. |

Gmail loads views without a full page load, so a `MutationObserver` looks for new toolbars and adds one button to each. The text goes in through the editor's own insert command, so Gmail treats it like typing and keeps its formatting and undo history.

The stand-in uses the same class names and attributes as `src/selectors.ts`. The content script only runs on `mail.google.com`, so to try the stand-in in your own dev browser, add the address you serve it from to `matches` in `src/manifest.json` while you work, and remove it before you ship.

## What to change first

The three things people most often change:

1. **The snippets.** Edit `STARTER_SNIPPETS` in `src/snippets.ts` to change what a new install starts with, or add your own on the options page. To fill in a field such as `{name}`, replace it in `insert` in `src/content/scripts.ts` before the text goes in.
2. **Where the button goes.** `SELECTORS.sendCell` picks the cell the button follows. Change it, or the `enhance` function in `src/content/scripts.ts`, to put the button elsewhere in the toolbar.
3. **The name and look.** The button and menu styles are the `CSS` string in `src/content/scripts.ts`. The name and description live in `src/manifest.json`, the icons in `src/images/`, and the options page colors in `src/options/styles.css`.

## Known limits

- The selectors in `src/selectors.ts` were not checked against a signed-in Gmail session. Gmail renames its classes from time to time: when the button stops appearing, inspect a reply box and update that file.
- Snippets are plain text. Bold, links and images are not kept.
- `chrome.storage.sync` holds about 100 KB in all and 8 KB per snippet, so very long or very many snippets do not fit. Switch to `chrome.storage.local` in `src/snippets.ts` to keep more, without syncing.
- If you never clicked into the message body, the snippet goes at the end of it.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/gmail-quick-replies) to start.

## License

MIT
