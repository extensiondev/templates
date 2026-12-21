# Salesforce Record Notes

> Keeps a private note for each Salesforce record in a side panel, saved only in your browser.

A browser extension template with one job. Open an account, contact, opportunity or any other Salesforce record, click the toolbar button, and a side panel shows your note for that record. Type and it saves as you go. Move to another record and the panel follows the tab: each record has its own note, and it is back when you return. The notes are yours alone and never leave the browser.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads the address and title of the active tab while that tab is on `*.lightning.force.com`, which is what its one host permission allows. From the address it takes the record ID and object type (`/lightning/r/Account/001.../view`), and from the title the record name. It has no content script and never reads the record's fields.

Each note is saved in the browser's extension storage (`storage.local`, never synced), keyed by the record ID, with the record's type and name so you can tell notes apart. The extension makes no network requests: nothing is sent to Salesforce or anywhere else.

## How it works

| File | What it does |
| --- | --- |
| `src/record.ts` | `RECORD_PATH`, the pattern that finds the object type and record ID in a Lightning address, and `recordFrom`, which turns a tab's address and title into a record. The file to change for another address shape. |
| `src/notes.ts` | Reads, writes and counts notes in `storage.local`, one key per record ID. An empty note is removed. |
| `src/sidebar/` | The panel: the record's type, name and ID, the note, and how many notes the browser holds. |
| `src/background.ts` | Opens the panel from the toolbar button: the side panel on Chrome and Edge, the sidebar on Firefox. |
| `stand-in/index.html` | A small page shaped like a Lightning account record, so the panel can be shown working without signing in. When its address has no record path, it adds one after `#`. |

The panel listens for tab switches and address changes and reloads the note for the record on screen. Typing saves after a short pause, and a pending save is written before the panel moves to the next record.

## What to change first

The three things people most often change:

1. **What a note holds.** A note is `{text, type, name, updatedAt}` in `src/notes.ts`. Add a field there (a reminder date, a tag, a follow-up checkbox) and an input for it in `src/sidebar/index.html` and `src/sidebar/scripts.ts`.
2. **Where it runs.** Add your org's address to `host_permissions` in `src/manifest.json`, for example `https://*.my.salesforce.com/*` for Classic pages, and widen `RECORD_PATH` in `src/record.ts` to match their record addresses.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the panel colors in `src/sidebar/styles.css`.

## Known limits

- Notes are kept per browser profile. They are not shared with Salesforce, your team or your other devices, and removing the extension deletes them.
- Notes are keyed by the record ID alone. A sandbox copied from production uses the same IDs, so a record and its sandbox copy share a note.
- The record name comes from the tab title, which Salesforce sets as `Name | Object | Salesforce`. Until the title loads the panel shows the ID.
- Only Lightning record pages (`/lightning/r/...`) are recognized. List views, reports and Classic pages show the empty state.
- The stand-in page is recognized only when it is served at an address the host permission covers, because the browser hides other tabs' addresses from the panel.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/salesforce-record-notes) to start.

## License

MIT
