# Code help for GitHub

> A side panel that explains the GitHub file, pull request or code selection you are reading, using your own Anthropic API key.

A browser extension template with one job. Open a file on GitHub, click the toolbar button and a panel opens beside the code. Press "Explain" and the answer comes back under three headings: what the code does, how it works, and what to notice first. Select a few lines to explain only those, or open a pull request's changed files to explain the change. Then ask questions in the box below. It explains; it does not review or grade the code. You bring your own Anthropic API key and paste it once in Settings.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads a page only when you press "Explain" or "Ask". Then it reads, through `activeTab` and `scripting`, the first of these it finds in the active tab: the text you selected, the open file on a GitHub file page, the changed files of a pull request, or the page's main text, up to 16,000 characters, with the page title and address. It sends that with your request to the Anthropic Messages API. It has no access to your pages until you click its toolbar button, never reads pages in the background and has no content script. It works on public and private repositories alike, because it reads only what the page shows you.

Your API key and model are saved in the browser's extension storage (`storage.local`, never synced) and the key is sent only to Anthropic. The only network requests go to the one origin in `host_permissions`: `api.anthropic.com`. The last 10 answers are kept in `storage.local`; "Clear" removes them.

## How it works

| File | What it does |
| --- | --- |
| `src/code.ts` | Reads the code from the active tab only when a button is pressed: the selection, the GitHub file, the pull request's changed files or the page text, in that order. |
| `src/anthropic.ts` | Calls the Anthropic Messages API from the browser with the key, the model and the `anthropic-dangerous-direct-browser-access` header, and returns the text of the reply. |
| `src/settings.ts` | Reads and writes the key and model in `storage.local`. `DEFAULT_MODEL` is `claude-haiku-5-5`. |
| `src/sidebar/` | The panel: the "Explain" button, the question box with its "Ask" button, and the answers. |
| `src/options/` | Settings: the API key and the model. |
| `src/background.ts` | Opens the panel from the toolbar button: the side panel on Chrome and Edge, the sidebar on Firefox. |

## What to change first

The three things people most often change:

1. **What "Explain" asks for.** `EXPLAIN_PROMPT` and `SYSTEM` in `src/sidebar/scripts.ts` set the headings and the rule that it explains rather than reviews. Add a button in `src/sidebar/index.html` that calls `run` with its own prompt, for example "Write a docstring for this".
2. **Where the code is read from.** The selectors in `src/code.ts` find GitHub's file view and pull request diff. Add the selectors of another code host there; `MAX_CODE_CHARS` sets how much goes into the prompt.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the colors in `src/sidebar/styles.css` and `src/options/styles.css`.

## Known limits

- A long file is cut at 16,000 characters. Select the part you care about to explain it whole.
- A large pull request loads its diffs as you scroll, so only the diffs on the page are read.
- The buttons read the tab where you clicked the toolbar button, because that click is what grants `activeTab`. After switching tabs, click the toolbar button on the new tab first.
- The explanation comes from a language model and can be wrong.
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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/explain-this-code) to start.

## License

MIT
