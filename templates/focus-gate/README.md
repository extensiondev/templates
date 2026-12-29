# Block distractions

> Puts a short countdown gate in front of the sites you list, with a popup switch to turn focus on or off.

A browser extension template with one job. List the sites that pull you away from work on the options page. When focus is on and you open one of them, a full-page gate asks "Do you really want to go here?" and counts down before Continue unlocks. Take me back leaves the site. Once you continue, the site stays open in that tab for ten minutes.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The content script loads on every http and https page, because the list of sites is yours to change. On each page it reads only the address's host name and compares it with your list; on any other site it does nothing. The list, the countdown and the on/off switch are saved in the browser's extension storage. A pass for a site you chose to continue to is kept in that site's session storage for the tab. It makes no network requests.

## How it works

| File | What it does |
| --- | --- |
| `src/settings.ts` | The defaults (four example sites, ten seconds, focus on), the storage helpers and the host name matching. |
| `src/content/scripts.ts` | Checks the page's host against the list and, on a match, draws the gate and runs the countdown. |
| `src/content/styles.css` | The gate's look, scoped under `#focus-gate`. |
| `src/action/` | The popup: the focus switch, a summary of the list and a link to the options page. |
| `src/options/` | The options page: the list of sites, one per line, and the countdown length. |

A listed site covers its subdomains, so `reddit.com` also gates `old.reddit.com`. The content script runs at `document_start`, so the gate covers the page before it paints.

## What to change first

The three things people most often change:

1. **Ask only during work hours.** Add a start and end hour to `Settings` in `src/settings.ts` and return early in `init` in `src/content/scripts.ts` when the time is outside them.
2. **A different gate.** Change the heading, add a "Why am I here?" text field the user must fill before Continue, or lengthen the pass in `PASS_MINUTES`.
3. **Fewer pages, fewer warnings.** If the list is fixed, replace the `matches` in `src/manifest.json` with only those sites, so the extension asks for less at install.

## Known limits

- The content script matches every site so the list can change without a reinstall, and the browser shows that broad access at install time.
- The gate cannot stop a page's audio or scripts from starting behind it; it only covers the page.
- Pages the browser protects, such as the Chrome Web Store and `chrome://` pages, cannot be gated.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/focus-gate) to start.

## License

MIT
