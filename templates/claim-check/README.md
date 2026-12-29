# Fact-check Wikipedia

> A side panel that lists the main claims of the page you read and marks those with no source, using your own Anthropic API key.

A browser extension template with one job. Open an article, click the toolbar button and a panel opens beside it. Press "Find claims" and the panel lists the page's main claims, each marked "Source cited", "No source on the page" or "Marked citation needed". Click a claim's quote to find that sentence on the page. It checks whether a claim has a citation next to it on the page; it never says whether a claim is true. You bring your own Anthropic API key and paste it once in Settings.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads a page only when you press "Find claims". Then it reads the active tab's title, address and the paragraphs of its main text (the first 14,000 characters) through `activeTab` and `scripting`, with each citation marker on the page turned into a "[source]" or "[citation needed]" tag, and sends them to the Anthropic Messages API. The model returns the claims with a quote from the page; the extension itself then finds each quote in the text and decides from the markers whether a source sits in the same sentence. A claim whose quote is not on the page is dropped. Clicking a quote runs one search on the page to scroll to it. It has no access to your pages until you click its toolbar button, never reads pages in the background and has no content script.

Your API key and model are saved in the browser's extension storage (`storage.local`, never synced) and the key is sent only to Anthropic. The only network requests go to the one origin in `host_permissions`: `api.anthropic.com`. The last result is kept in `storage.local`; "Clear" removes it.

## How it works

| File | What it does |
| --- | --- |
| `src/page.ts` | Reads the article's paragraphs with their citation markers, and scrolls the page to a quote when one is clicked. |
| `src/claims.ts` | The prompt that asks for claims as JSON, and the check that finds each quote in the page text and marks it sourced, unsourced or flagged. |
| `src/anthropic.ts` | Calls the Anthropic Messages API from the browser with the key, the model and the `anthropic-dangerous-direct-browser-access` header. |
| `src/settings.ts` | Reads and writes the key and model in `storage.local`. `DEFAULT_MODEL` is `claude-haiku-5-5`. |
| `src/sidebar/` | The panel: the "Find claims" button, the filter and the list of claims. |
| `src/options/` | Settings: the API key and the model. |
| `src/background.ts` | Opens the panel from the toolbar button: the side panel on Chrome and Edge, the sidebar on Firefox. |

## What to change first

The three things people most often change:

1. **What counts as a source.** The `sup` handling in `src/page.ts` turns Wikipedia's reference markers into "[source]". For another site, mark its footnote links or inline links there, and the rest of the check works unchanged.
2. **How many claims, and which.** `CLAIMS_PROMPT` and `MAX_CLAIMS` in `src/claims.ts` set what the model is asked for. Ask for statistics only, or for claims about people only.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the badge colors in `src/sidebar/styles.css`.

## Known limits

- It tells you whether a claim has a citation on the page, not whether the claim or the citation is right.
- A claim the model words differently from the page is dropped, because its quote cannot be found. Press "Find claims" again for a new set.
- On sites other than Wikipedia, only footnote markers in `sup` elements count as sources, so most claims there show as having none.
- The button reads the tab where you clicked the toolbar button, because that click is what grants `activeTab`.
- Firefox requires version 127 or later, which grants host permissions at install.
- The key is stored unencrypted in the browser profile, like any extension setting. Use a key with a spending limit.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/claim-check) to start.

## License

MIT
