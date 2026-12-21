# Hide Private Data

> Hides emails, phone numbers and card numbers on every page behind one switch in a popup.

A browser extension template with one job. Turn the switch on before you share your screen or record a demo, and every email address, phone number and card number on your open tabs becomes a solid bar in the text's own color. Turn it off and the pages go back to how they were, with no reload. New text that a page adds later is covered as it appears.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads the text of every page you open, in every frame, so it can find the values to hide. That text is matched on your device by the patterns in `src/patterns.ts` and never leaves the page: the extension makes no network requests and loads no remote code. It saves one on/off value in the browser's extension storage. Its only permission is `storage`.

## How it works

| File | What it does |
| --- | --- |
| `src/patterns.ts` | One pattern per kind of value (card, email, phone), each with a check that drops false matches, plus `SKIP_SELECTOR`, the page elements it never touches. The file to change when you want to hide something else. |
| `src/settings.ts` | The switch: its default and the storage read, write and watch helpers. |
| `src/content/scripts.ts` | Walks the page's text, wraps each match in a `<span>` styled as a solid bar, watches the page for new text, and unwraps everything when the switch goes off. |
| `src/action/` | The popup: the switch and the list of what it hides. |

Card numbers must pass the Luhn checksum, and phone numbers must have 10 to 15 digits in a phone-like shape, so order numbers, dates, versions and IP addresses stay visible. When two patterns match the same text, the one listed first in `PATTERNS` wins. The hidden value stays in the page but is never painted and cannot be selected, so there is nothing to un-blur.

## What to change first

The three things people most often change:

1. **What gets hidden.** Add an entry to `PATTERNS` in `src/patterns.ts` with a label, a global regular expression and a `valid` check, and add its key to the `Kind` type. The content script and the popup list pick it up. For example, a US Social Security number is `/\b\d{3}-\d{2}-\d{4}\b/g`, and an IBAN starts with two letters and two digits.
2. **Where it runs.** Change `matches` in `src/manifest.json` to limit it to the sites you share, for example `"https://mail.google.com/*"`. Add selectors to `SKIP_SELECTOR` in `src/patterns.ts` for parts of a page it should leave alone.
3. **How it hides, and the defaults.** The bar is the `CSS` string in `src/content/scripts.ts`: swap it for `filter: blur(6px)` to blur instead. Set `ENABLED_BY_DEFAULT` in `src/settings.ts` to `true` to start on. The name and description live in `src/manifest.json`, the icons in `src/images/`, and the popup colors in `src/action/styles.css`.

## Known limits

- Matching runs on one text node at a time, so a value split across elements (for example `<b>alex</b>@example.com`) is not hidden.
- Form fields, editable areas, the tab title, tooltips, images, PDFs and closed shadow roots are left as they are.
- Names and street addresses have no fixed shape, so regular expressions cannot find them reliably. Add your own name to `PATTERNS` as a literal to hide it everywhere.
- On a slow page a value can show for a moment before it is covered, because the page is scanned as it loads.
- Phone matching is shape-based, not checked against each country's numbering plan, so an unusual number can be missed or a long reference number caught.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/hide-private-data) to start.

## License

MIT
