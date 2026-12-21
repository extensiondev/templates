# Declutter Reddit

> Hides promoted posts, the sidebar, Recommended, Popular and chat on Reddit, each behind its own switch.

A browser extension template with one job. Open the popup on www.reddit.com, flip a switch, and the open tab changes at once with no reload. Five switches hide promoted posts, the right sidebar, the "Recommended" and "Popular" modules and the chat button. When the sidebar is hidden, the post column widens to fill the space. The options page holds the same switches plus a list of subreddits where the extension stays off. Your choices are saved in `chrome.storage.sync`, so they follow your browser account.

It is written in TypeScript on Manifest V3 and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension runs only on `https://www.reddit.com/*`, where it adds one stylesheet and reads the page's address to know which subreddit you are in. It reads nothing else from the page. It saves five on/off values and your list of subreddits in the browser's synced extension storage, which the browser may copy to your other devices signed in to the same account. It makes no network requests and loads no remote code. Its only permissions are the `www.reddit.com` host and `storage`.

## How it works

| File | What it does |
| --- | --- |
| `src/selectors.ts` | Every Reddit CSS selector, grouped by switch, plus the elements that widen when the sidebar is hidden. The one place to update when Reddit changes its markup. |
| `src/settings.ts` | The switches (label, hint, default), the subreddit list and the storage read, write and watch helpers. |
| `src/content/scripts.ts` | Turns the selectors into one stylesheet and sets one class per active switch on `<html>`. Removes them all on a subreddit in your list. |
| `src/switch-list.ts` | Draws the switch rows shared by the popup and the options page. |
| `src/action/` | The popup: the five switches and a link to the options page. |
| `src/options/` | The options page: the same switches and the subreddits where the extension stays off. |

Hiding is done in CSS, keyed off classes such as `declutter-reddit-hide-promoted` on `<html>`. Posts that infinite scroll loads later match the same rules, so there is no observer watching each post. Reddit moves between pages without a full load, so the content script checks the address twice a second and turns the classes off or on when you enter or leave a subreddit in your list.

Current Reddit (shreddit) is built from custom elements: promoted posts are `shreddit-ad-post`, posts are `shreddit-post`, the right rail is `#right-sidebar-container` or `[slot="right-sidebar"]`, and chat is `reddit-chat-entry-point` or a link to `/chat`.

## What to change first

The three things people most often change:

1. **What gets hidden.** Edit the lists in `src/selectors.ts`. To hide the left navigation too, add a `nav` key with `'#left-sidebar-container'`, then add the same key with a label, hint and default to `SWITCHES` in `src/settings.ts`. The popup, the options page and the content script pick it up, and TypeScript fails the build if the two files disagree.
2. **How wide the post column gets.** The widening rules are the `WIDEN` lists in `src/selectors.ts` and the declarations in `buildCss` in `src/content/scripts.ts`. Swap `max-width: 100%` for a fixed width such as `960px` to keep long lines readable.
3. **The defaults, name and look.** Each switch has an `on` default in `src/settings.ts`. The name and description live in `src/manifest.json`, the icons in `src/images/`, and the colors in `src/action/styles.css` and `src/options/styles.css`.

## Known limits

- Reddit changes its markup often, and the selectors here will stop matching some day. When something reappears, inspect it and update `src/selectors.ts`, the one place every selector lives.
- The "Recommended" and "Popular" selectors cover the modules seen today. Reddit renames and moves these often, so expect to adjust them first. Recommended posts are hidden only when the page also has ordinary posts, because signed-out Reddit marks every post on the front page and r/popular as recommended.
- Parts of Reddit drawn inside closed shadow roots cannot be reached by a page stylesheet, so they stay visible.
- Only `www.reddit.com` is covered. `old.reddit.com`, `new.reddit.com` and the mobile site use other markup and other hosts.
- The selectors use CSS `:has()`, so Firefox 127 or later is required (set in `src/manifest.json`).
- `chrome.storage.sync` has small quotas, which is plenty for five switches and a list of subreddits but not for large data.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/declutter-reddit) to start.

## License

MIT
