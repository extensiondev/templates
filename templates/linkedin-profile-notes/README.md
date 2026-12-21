# LinkedIn Profile Notes

> Adds private notes and tags to LinkedIn profiles, kept in your browser and exportable as JSON.

A browser extension template with one job. Open someone's profile on LinkedIn and a small notes card sits in the bottom right corner. Write how you met, what you talked about or what to follow up on, and add tags such as `recruiter, conference`. It saves as you type and is back the next time you open that profile. The options page lists every note, filters by name, tag or text, and exports them all as one JSON file.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The content script runs on `www.linkedin.com` and does nothing outside profile pages (`/in/...`). On a profile it reads exactly two things: the profile path from the address, which is the key a note is stored under, and the display name shown at the top of the page, kept with the note so the options page list is readable. It reads nothing else from the profile: no headline, photo, contact details, connections or messages.

Your notes, tags and those names are saved in the browser's extension storage (`storage.local`, never synced). The extension makes no network requests and sends nothing to LinkedIn or anywhere else. The JSON export is a file you download yourself.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | `PROFILE_PATH`, the address pattern of a profile, and the selectors for the display name. The only file to change when LinkedIn changes its markup. |
| `src/notes.ts` | Reads, writes, lists and removes notes in `storage.local`, one key per profile path. A note with no text and no tags is removed. |
| `src/content/` | The notes card: finds the profile path, loads its note, saves as you type, and follows you from profile to profile. |
| `src/options/` | The list of every note, with a filter, Delete buttons and Export JSON. |
| `stand-in/index.html` | A small page shaped like a LinkedIn profile, with the same heading markup the name selectors look for, so the card can be shown working without signing in. When its address is not a profile path, it sets one. |

LinkedIn moves between pages without a full load, so the content script matches the whole site and watches for the address to change. When it leaves a profile, the card is removed and any pending save is written first.

## What to change first

The three things people most often change:

1. **What a note holds.** A note is `{path, name, note, tags, updatedAt}` in `src/notes.ts`. Add a field there, for example a follow-up date, and an input for it in `src/content/scripts.ts`. The export picks it up with no change.
2. **Where the card sits.** It floats in the bottom right corner, styled in `src/content/styles.css`. To place it inside the page instead, add a selector for the element to follow to `src/selectors.ts` and insert the card after it in `sync` in `src/content/scripts.ts`.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the colors in `src/content/styles.css` and `src/options/styles.css`.

## Known limits

- The name selectors were written without signing in to LinkedIn and are checked only against `stand-in/index.html`. When the options page shows a path instead of a name, inspect the name on a profile and add its selector to `src/selectors.ts`.
- The stand-in page is matched only when it is served on `www.linkedin.com`, the one site in `matches`.
- Notes are kept per browser profile. They are not shared with LinkedIn or your other devices, and removing the extension deletes them. Export first.
- A note follows the profile path. When someone changes their custom profile address, the old note stays under the old path.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/linkedin-profile-notes) to start.

## License

MIT
