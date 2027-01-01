# Pause distracting sites

> Puts a short countdown in front of the sites you list, with a popup switch to turn it on or off.

A browser extension template with one job. List the sites that pull you away from work on the options page. When focus is on and you open one of them, a full-page screen asks "Do you really want to go here?" and counts down before Continue unlocks. Take me back leaves the site. Once you continue, the site stays open in that tab for ten minutes.

Every file is one the browser loads as it is, on Manifest V3 for Chrome, Firefox and Edge. There is nothing to install and no build step, so you can change it from a chat and load the `src` folder straight away.

## What it can read

It reads only the address of each page to decide whether to show the countdown, and sends nothing anywhere. The page script loads on every http and https page, because the list of sites is yours to change. On each page it reads only the address's host name and compares it with your list; on any other site it does nothing. The list, the countdown and the on/off switch are saved in the browser's extension storage. A pass for a site you chose to continue to is kept in that site's session storage for the tab. It makes no network requests.

## How it works

| File | What it does |
| --- | --- |
| `src/settings.js` | The defaults (four example sites, ten seconds, focus on), the storage helpers and the host name matching, shared by every page of the extension. |
| `src/content/scripts.js` | Checks the page's host against the list and, on a match, draws the countdown screen. |
| `src/content/styles.css` | The countdown screen's look, scoped under `#focus-gate`. |
| `src/action/` | The popup: the focus switch, a summary of the list and a link to the options page. |
| `src/options/` | The options page: the list of sites, one per line, and the countdown length. |

A listed site covers its subdomains, so `reddit.com` also covers `old.reddit.com`. The page script runs at `document_start`, so the countdown covers the page before it paints. `settings.js` puts its helpers on `globalThis`, and the manifest and each page load it before the script that uses it, so the files need no import step.

## What to change first

The three things people most often change:

1. **Ask only during work hours.** Add a start and end hour to `DEFAULTS` and `readSettings` in `src/settings.js` and return early in `init` in `src/content/scripts.js` when the time is outside them.
2. **A different screen.** Change the heading, add a "Why am I here?" text field the user must fill before Continue, or lengthen the pass in `PASS_MINUTES`.
3. **Fewer pages, fewer warnings.** If the list is fixed, replace the `matches` in `src/manifest.json` with only those sites, so the extension asks for less at install.

## Known limits

- The page script matches every site so the list can change without a reinstall, and the browser shows that broad access at install time.
- The countdown cannot stop a page's audio or scripts from starting behind it; it only covers the page.
- Pages the browser protects, such as the Chrome Web Store and `chrome://` pages, cannot be covered.

## Load it in your browser

1. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
2. Press **Load unpacked** and choose the `src` folder.

In Edge, open `edge://extensions` and do the same. In Firefox, open `about:debugging#/runtime/this-firefox`, press **Load Temporary Add-on** and choose `src/manifest.json`.

To have the browser reload on every edit, run `npx extension dev` from this folder, or `npx extension dev --browser=firefox`.

## Share it or publish it

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/pause-distracting-sites) to start.

## License

MIT
