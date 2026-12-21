# YouTube Notes and Transcript

> Shows a YouTube video's transcript in a side panel and keeps timestamped notes for each video.

A browser extension template with one job. Click the toolbar button on a YouTube watch page and a side panel opens beside the video. Write a note and it is stamped with the video's current time; click any timestamp to jump the video there. When the video has a transcript, press Load and the panel lists it line by line, each line a link to its moment.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The content script runs only on `www.youtube.com`. On a watch page it reads the video id from the address, the video title, the player's current time and the transcript lines YouTube has already drawn on the page. Notes are saved in the browser's extension storage, one entry per video. It makes no network requests, so the notes and the transcript stay in the browser.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | Every YouTube CSS selector: the player, the title, the transcript button and the transcript lines. The only file to change when YouTube changes its markup. |
| `src/notes.ts` | The message and note types, the storage read and write helpers, and the time formatting. |
| `src/content/scripts.ts` | Answers the side panel: reads the video state, seeks the player and opens YouTube's own transcript panel. |
| `src/sidebar/` | The side panel (a sidebar on Firefox): the note form, the notes list and the transcript. |
| `src/background.ts` | Opens the panel when the toolbar button is clicked. |

The panel asks the active tab's content script for the video state with `chrome.tabs.sendMessage`, so the extension needs no `tabs` permission. The transcript comes from YouTube's own "Show transcript" panel: Load clicks that button, then reads the lines it draws. Notes live in `chrome.storage.local` under `notes:<videoId>`.

## What to change first

The three things people most often change:

1. **Where notes go.** Notes are a plain array per video in `src/notes.ts`. Add an "Export as Markdown" button to the panel that builds a list of `[m:ss](https://youtu.be/<id>?t=<seconds>) note` lines and copies it with `navigator.clipboard.writeText`.
2. **What a note holds.** Add a field to the `Note` type, such as a color or a tag, and render it in `renderNotes` in `src/sidebar/scripts.ts`.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the panel colors in `src/sidebar/styles.css`.

## Known limits

- The transcript appears only for videos that offer one, and only after YouTube draws it. If Load finds no button, the video has no transcript.
- The "Show transcript" button is matched by its English label as a fallback. For another language, change that string in `src/selectors.ts`.
- On Firefox the panel is a sidebar, opened from the toolbar button or the sidebar menu.
- YouTube changes its markup often. When the transcript stops loading, inspect it and update `src/selectors.ts`.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/youtube-notes) to start.

## License

MIT
