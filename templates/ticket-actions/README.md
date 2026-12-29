# Ticket shortcuts

> Adds an action bar to Jira and Zendesk tickets: copy a Markdown link or a short summary, or open the ticket in a new tab.

A browser extension template with one job. Open a Jira issue or a Zendesk ticket and a small bar appears in the bottom right corner with the ticket key and three buttons. Copy link puts `[DEMO-42 Checkout button does nothing on Safari](https://your-team.atlassian.net/browse/DEMO-42)` on the clipboard. Copy summary puts the key, title, status and assignee there, one per line, with the address. Open in new tab opens the ticket on its own page, useful when it is shown in a board or a split view. An options page has one switch per site.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension runs only on `*.atlassian.net` and `*.zendesk.com` pages. There it reads the page address and four values shown on a ticket: its key or number, title, status and assignee, matched by the selectors in `src/selectors.ts`. It reads them in the page to label the bar and to build the text you copy. It saves two on/off values in the browser's extension storage. It makes no network requests, so nothing leaves the browser except the text you paste yourself.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | One entry per site: the host it runs on, how to find the ticket key in the address, the canonical ticket address, and the selectors for the key, title, status and assignee. The only file to change when a site changes its markup. |
| `src/ticket.ts` | Reads a ticket from the page with those selectors and formats the Markdown link and the summary. |
| `src/settings.ts` | The per-site switches (label, hint, default) and the storage read, write and watch helpers. |
| `src/content/` | The action bar: finds the ticket, shows the bar, copies to the clipboard and opens the new tab. |
| `src/options/` | The options page: one switch per site. |
| `stand-in/` | `jira.html` and `zendesk.html`, two small pages with the same markup the selectors look for, so the bar can be shown working without signing in to either site. |

Jira and Zendesk change the page without a full load, so the content script watches the page and shows or hides the bar as you move between tickets and lists.

## What to change first

The three things people most often change:

1. **What gets copied.** `markdownLink` and `summary` in `src/ticket.ts` build the two texts. To add a field such as priority, add a `priority` list to both sites in `src/selectors.ts`, read it in `readTicket` and add a line to `summary`.
2. **Which sites it runs on.** Add an entry to `SITES` in `src/selectors.ts` and a switch with the same key to `SWITCHES` in `src/settings.ts`, then add the site's address to `matches` in `src/manifest.json`. TypeScript fails the build if the two files disagree.
3. **The buttons, name and look.** The buttons are made in `src/content/scripts.ts` and styled in `src/content/styles.css`. The name and description live in `src/manifest.json`, the icons in `src/images/`, and the options page colors in `src/options/styles.css`.

## Known limits

- The selectors were written without signing in to Jira or Zendesk and are checked only against the pages in `stand-in/`. On a real site, open a ticket and check that the summary has a title, status and assignee. When one reads "unknown" or "unassigned", inspect that field and add its selector to `src/selectors.ts`.
- The stand-in pages show the markup, not the address. The content script runs on them only when they are served at an address listed in `matches`.
- Jira Data Center and Zendesk on a custom domain are not matched. Add their address to `matches` in `src/manifest.json` and a `host` pattern to `src/selectors.ts`.
- Copying needs a click on the page, which is how browsers allow clipboard access. When the clipboard API is refused, the bar falls back to the older copy command.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/ticket-actions) to start.

## License

MIT
