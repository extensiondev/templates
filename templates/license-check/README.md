# Check license keys

> Checks a license key against your own server and unlocks a paid feature in the popup, with a demo mode that needs no account.

A browser extension template with one job: the starter for a paid extension. A person pastes a license key on the options page, the background worker asks your server whether it is valid, and the popup shows "Licensed" or "Unlicensed" and unlocks one sample feature. The answer is cached and checked again on a schedule, so the server is not called on every popup open.

It works with any license server that answers one JSON request, so it names no payment company. Demo mode is on out of the box: keys are checked inside the extension against a short fixed list, so you can try the whole flow with no account and no server.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads no pages and has no content script. It saves the license key, the last answer from your server and a random install ID in the browser's extension storage. With demo mode off it sends the key and that install ID to the one URL in `src/license-config.ts`, and nowhere else. Its permissions are `storage` and `alarms`.

## How it works

| File | What it does |
| --- | --- |
| `src/license-config.ts` | The settings: `LICENSE_ENDPOINT`, `DEMO_MODE` with its `DEMO_KEYS`, the re-check interval and the request timeout. The only file to change to go live. |
| `src/license.ts` | Asks the server (or the demo list), and reads, writes and watches the cached answer in `chrome.storage.local`. |
| `src/background.ts` | Runs every check, on request from the popup or options page, on browser start when the answer is stale, and on an alarm every `RECHECK_INTERVAL_MINUTES`. |
| `src/options/` | The options page: paste a key, save and check it, or remove it. Shows a demo mode banner while demo mode is on. |
| `src/action/` | The popup: the Licensed or Unlicensed badge and the sample paid feature, a password generator. |

The server contract is one request:

```http
POST <LICENSE_ENDPOINT>
Content-Type: application/json

{"key": "XXXX-XXXX-XXXX", "instance": "<random install ID>"}
```

It answers `{"valid": true}` or `{"valid": false}`, plus an optional `"expiresAt"` ISO 8601 time. A key past `expiresAt` reads as Unlicensed even before the next check. When the server cannot be reached, the last answer for that key is kept and the check runs again on the next popup open, so a short outage does not lock out a paying user.

## What to change first

The three things people most often change:

1. **Your license server.** Set `LICENSE_ENDPOINT` in `src/license-config.ts` and set `DEMO_MODE` to `false`. Most license and payment providers offer a validation endpoint: put a small server or serverless function in front of it that answers the contract above, so the provider's secret key never ships inside the extension. The server must allow cross-origin requests from the extension (an `Access-Control-Allow-Origin` header), or add its origin to `host_permissions` in `src/manifest.json`.
2. **The paid feature.** The password generator in `src/action/scripts.ts` is a stand-in. Gate your own feature with `isLicensed(await readVerdict())` anywhere in the extension. Gate it in the background too if it does work there, since the popup is only the visible lock.
3. **The schedule, name and look.** `RECHECK_INTERVAL_MINUTES` sets how often a key is checked again. The name and description live in `src/manifest.json`, the icons in `src/images/`, and the colors in `src/action/styles.css` and `src/options/styles.css`.

## Known limits

- Demo mode accepts the keys in `DEMO_KEYS` (`DEMO-PRO-2026` and `DEMO-TRIAL-0001` are valid, `DEMO-EXPIRED-0000` has expired). Anyone can read them in the built extension, so never ship with demo mode on.
- Everything in an extension runs on the user's machine, so a determined user can patch the check out. A license gate keeps honest users honest. Features that must not be copied belong on your server, behind the same key.
- The install ID is random and stored locally. Removing and reinstalling the extension makes a new one, so count activations on the server with that in mind.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/license-check) to start.

## License

MIT
