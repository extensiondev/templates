# Explain this paper

> A side panel that explains the arXiv paper you are reading in plain words and answers follow-ups, using your own Anthropic API key.

A browser extension template with one job. Open a paper on arXiv, click the toolbar button and a panel opens beside it. Press "Explain" and the answer comes back under four headings: the paper in plain words, its key terms, its method, and what it claims is new. Then ask follow-up questions in the box below. You bring your own Anthropic API key and paste it once in Settings. Until a key is saved, the panel says where to add one.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads a page only when you press "Explain" or "Ask". Then it reads the active tab's title, address, authors, abstract and visible text (the first 16,000 characters) through `activeTab` and `scripting`, and sends them with your request to the Anthropic Messages API. On arXiv it reads the abstract and author lines by their page structure; on any other page it reads the main text. It has no access to your pages until you click its toolbar button, never reads pages in the background and has no content script.

Your API key and model are saved in the browser's extension storage (`storage.local`, never synced) and the key is sent only to Anthropic. The only network requests go to the one origin in `host_permissions`: `api.anthropic.com`. The last 10 answers are kept in `storage.local`, so they are still there when you reopen the panel; "Clear" removes them.

## How it works

| File | What it does |
| --- | --- |
| `src/paper.ts` | Reads the paper from the active tab only when a button is pressed: title, authors and abstract by arXiv's page structure, and the main text. |
| `src/anthropic.ts` | Calls the Anthropic Messages API from the browser with the key, the model and the `anthropic-dangerous-direct-browser-access` header, and returns the text of the reply. |
| `src/settings.ts` | Reads and writes the key and model in `storage.local`. `DEFAULT_MODEL` is `claude-haiku-5-5`. |
| `src/sidebar/` | The panel: the "Explain" button, the follow-up box with its "Ask" button, and the answers. |
| `src/options/` | Settings: the API key and the model. |
| `src/background.ts` | Opens the panel from the toolbar button: the side panel on Chrome and Edge, the sidebar on Firefox. |

## What to change first

The three things people most often change:

1. **What "Explain" asks for.** `EXPLAIN_PROMPT` and `SYSTEM` in `src/sidebar/scripts.ts` set the four headings and how the answers sound. Change the headings, or add a button in `src/sidebar/index.html` that calls `run` with its own prompt, for example "Explain this to a high school student".
2. **What is read from the page.** The selectors in `src/paper.ts` pick the title, authors and abstract on arXiv; `MAX_PAPER_CHARS` sets how much of the text goes into the prompt, and `MAX_TOKENS` in `src/anthropic.ts` caps the length of the answer.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the colors in `src/sidebar/styles.css` and `src/options/styles.css`.

## Known limits

- An arXiv abstract page holds only the abstract, so "Explain" works from the abstract there. Open the paper's HTML version (the "HTML" link on the abstract page) for an explanation of the whole text. PDFs are not read.
- The buttons read the tab where you clicked the toolbar button, because that click is what grants `activeTab`. After switching tabs, click the toolbar button on the new tab first. In Firefox a press on a panel button alone does not grant `activeTab`.
- The explanation comes from a language model and can be wrong. Check anything important against the paper itself.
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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/explain-this-paper) to start.

## License

MIT
