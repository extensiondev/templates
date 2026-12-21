# Clip to Markdown

> Turns the selection or the whole article on a page into Markdown, then copies it or saves a .md file.

A browser extension template with one job. Open the popup and it shows your selection as Markdown, or the whole article when nothing is selected. Copy it or download a `.md` file. From the right-click menu, "Copy selection as Markdown" and "Copy page as Markdown" put it straight on the clipboard.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads a page only when you open the popup or pick one of its menu items on that page, through `activeTab`. Then it reads the selection, or the article, and turns it into Markdown on your device. It saves nothing, makes no network requests and loads no remote code. It has no content script, so it never runs on pages you do not clip.

## How it works

| File | What it does |
| --- | --- |
| `src/markdown.ts` | The converter: headings, paragraphs, bold, italics, links, images, lists, quotes, code and tables. It runs inside the page, so it is one self-contained function. |
| `src/selectors.ts` | `ARTICLE`, the selectors tried in order to find the article, and `SKIP`, the elements left out (navigation, headers, footers, forms). |
| `src/clip.ts` | Runs the converter on a tab, and copies text from the page for the context menu. |
| `src/background.ts` | The two context menu items. |
| `src/action/` | The popup: Selection or Whole article, the Markdown, Copy and Download .md. |

The whole-article clip starts with the page title as a heading and a `Source:` line with the address.

## What to change first

The three things people most often change:

1. **What counts as the article.** Edit `ARTICLE` and `SKIP` in `src/selectors.ts`. For a site you clip often, put its content selector first, for example `'.post-body'`.
2. **The Markdown it writes.** Each element has a case in `convert` in `src/markdown.ts`. Change `_` to `*` for italics, add front matter in `withSource`, or turn links into reference links.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the popup colors in `src/action/styles.css`.

## Known limits

- Pages that draw text in a canvas, or inside cross-origin frames, give little or no Markdown.
- Browser pages such as `chrome://` and the store pages cannot be read by any extension.
- Images and links keep their full addresses; nothing is downloaded.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/clip-to-markdown) to start.

## License

MIT
