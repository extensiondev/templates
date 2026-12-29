# Chat about any page

> A side panel chat about the current page, using your own API key for the AI provider you pick.

A browser extension template with one job. Click the toolbar button and a chat opens beside the page. Ask anything, and tick "Include this page" when you want the answer to be about what you are reading. You bring your own API key for OpenAI or Anthropic and paste it once in Settings.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads a page only when you tick "Include this page" and send a message. Then it reads that tab's title, address and visible text (the first 12,000 characters), puts them in the prompt, and unticks the box. It never reads pages in the background and has no content script.

Your API key, provider and model are saved in the browser's extension storage (`storage.local`, never synced) and the key is sent only to the provider you pick. The only network requests go to the provider endpoints listed in `host_permissions`: `api.openai.com` and `api.anthropic.com`. The chat is kept in `storage.local` too, including the text of any page you chose to include, so it is still there when you reopen the panel; "Clear chat" removes it.

## How it works

| File | What it does |
| --- | --- |
| `src/providers.ts` | One entry per AI provider: its endpoint, default model, request shape and how to read the reply. The file to change to add a provider. |
| `src/settings.ts` | Reads and writes the provider, key and model in `storage.local`. |
| `src/page.ts` | Reads the active tab's text through `activeTab` and `scripting`, only when asked. |
| `src/sidebar/` | The chat: the message list, the "Include this page" box and the prompt. |
| `src/options/` | Settings: provider, API key and model. |
| `src/background.ts` | Opens the chat from the toolbar button: the side panel on Chrome and Edge, the sidebar on Firefox. |

## What to change first

The three things people most often change:

1. **The provider.** Add an entry to `PROVIDERS` in `src/providers.ts` with its endpoint, request and reply, and add the endpoint's origin to `host_permissions` in `src/manifest.json`. A provider with an OpenAI-compatible API (Groq, Mistral, a local server) can copy the `openai` entry and change the endpoint.
2. **What the assistant is told.** The `SYSTEM` prompt in `src/sidebar/scripts.ts` sets its tone. `MAX_PAGE_CHARS` in `src/page.ts` sets how much of the page goes into the prompt, and the selector there picks the part of the page that is read.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the colors in `src/sidebar/styles.css` and `src/options/styles.css`.

## Known limits

- "Include this page" works on the tab where you clicked the toolbar button. After switching tabs, click the button on the new tab first, which is how `activeTab` grants access.
- Browser pages such as `chrome://` and the store pages cannot be read by any extension.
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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/ai-chat-companion) to start.

## License

MIT
