# Refill any form

> Records the values of a form on the current page and fills them back later on the same site, from a popup.

A browser extension template with one job. Fill a form, open the popup and press Record: the values of every text field, select, checkbox, radio button and text area on the page are saved. Come back later, open the popup on the same site and press Replay, and the form fills itself in again. Each site keeps its own list of recordings, and each one can be deleted.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension has no content script and no host permissions. It reads a page only when you press Record or Replay in its popup, through the `activeTab` and `scripting` permissions, and only in the tab you are looking at. Record reads the values of the form fields on that page, skipping password, hidden and file fields. Recordings are saved in the browser's extension storage, keyed by the site's origin, and the extension makes no network requests. Its permissions are `activeTab`, `scripting` and `storage`.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | Which elements count as fields (`FIELDS`) and which input types are never recorded (`SKIPPED_INPUT_TYPES`). |
| `src/page.ts` | The two functions that run in the page: `captureFields` reads each field and gives it a stable selector, `replayFields` finds each one again and fills it. |
| `src/recordings.ts` | The recording type and the per-origin read, add and delete helpers on `chrome.storage.local`. |
| `src/action/` | The popup: Record, and the list of this site's recordings with Replay and Delete. |
| `stand-in/index.html` | A sample form with an ID field, name fields, a field with neither, a select, radio buttons, a checkbox and a password field, so the extension.dev preview can show a record and replay with nothing to sign in to. |

Each field gets a selector that should still match after a reload: its `id` when that is unique, then its `name` (with the `value` for radio buttons and checkboxes), then a short CSS path from the nearest parent with an ID. Replay sets each value the way typing would and fires `input` and `change`, so pages built with React, Vue and similar libraries see the new values. It only fills a page whose origin matches the recording.

## What to change first

The three things people most often change:

1. **What gets recorded.** Edit `SKIPPED_INPUT_TYPES` in `src/selectors.ts`, for example remove `'password'` to record passwords on a local test site (they are then stored in plain text). Narrow `FIELDS` to record only one form, such as `'#signup input, #signup select'`.
2. **How recordings are named and kept.** The name is the page title and the time, set in the Record handler in `src/action/scripts.ts`. Recordings live in `chrome.storage.local` under `forms:<origin>` in `src/recordings.ts`: switch to `chrome.storage.sync` to share small ones between browsers.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the popup colors in `src/action/styles.css`.

## Known limits

- Only the top frame is recorded. Fields inside iframes and closed shadow roots are skipped.
- Rich text editors built on `contenteditable` are not form fields, so they are not recorded.
- A field without an `id` or `name` falls back to its position on the page. If the page layout changes, replay reports it as not found.
- Browser pages such as the new tab page, settings and extension stores cannot be scripted, so the popup says the page cannot be recorded.
- Saved values stay in extension storage until you delete the recording. Do not record personal or payment details on a shared computer.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/form-replay) to start.

## License

MIT
