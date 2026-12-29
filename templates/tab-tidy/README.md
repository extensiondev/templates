# Tidy your tabs

> Lists the current window's tabs by site, closes duplicate and unused tabs, and groups tabs by site into tab groups.

A browser extension template with one job. Click its toolbar button and a popup lists the open tabs of the current window grouped by site, with a count per site. One button closes every duplicate tab, one sorts the tabs into tab groups named after each site, and a "Close tabs older than" select (1 hour, 1 day, 1 week) closes the tabs you have not used in that time. Pinned tabs and the tab you are on are never closed.

It is written in TypeScript on Manifest V3 and targets Chrome and Edge with [Extension.js](https://extension.js.org). It also builds for Firefox, where everything but the group button works.

## What it can read

The popup reads the address, title, pinned state and last-used time of the tabs in the current window, through the `tabs` permission, only while the popup is open. It closes tabs when you press a button, and on Chrome and Edge moves them into tab groups through `tabGroups`. It stores nothing, has no background script and no content script, reads no page content, makes no network requests and loads no remote code. Its only permissions are `tabs` and `tabGroups`.

## How it works

| File | What it does |
| --- | --- |
| `src/sites.ts` | Turns a tab's URL into the site name it is listed and grouped under (`example.com`, "Local files" or "Browser pages") and sorts the sites by tab count. The file to change when you want to group tabs another way. |
| `src/tabs.ts` | The three actions: finds duplicate tabs, finds tabs not used within an age, closes tabs, and groups tabs by site. Also holds `AGES`, the select's choices, and `MIN_TABS_PER_GROUP`. |
| `src/action/` | The popup: the counts, the buttons, the age select and the list of tabs by site. Clicking a tab in the list switches to it. |

A tab is a duplicate when another tab in the window has the exact same URL. Of each set it keeps the active tab, then a pinned one, then the most recently used, and closes the rest. The age rule reads `tab.lastAccessed`, so a tab the browser does not date is left open. Grouping skips pinned tabs and sites with fewer than two tabs, and adds to an existing group with the same title instead of making a second one. The group button is hidden when `chrome.tabGroups` is undefined, as in Firefox.

## What to change first

The three things people most often change:

1. **The age choices.** Edit `AGES` in `src/tabs.ts`, for example add `{label: '1 month', ms: 30 * 24 * HOUR}`. The select and the status line pick it up.
2. **How tabs are grouped.** `siteOf` in `src/sites.ts` decides the site name. Return the registrable domain to put `mail.google.com` and `docs.google.com` together, or set `MIN_TABS_PER_GROUP` in `src/tabs.ts` to `1` to group single tabs too.
3. **The name and look.** The name and description live in `src/manifest.json`, the icons in `src/images/`, and the popup colors in `src/action/styles.css`.

## Known limits

- It works on the current window only. Tabs in other windows are not listed, closed or grouped.
- Duplicates are exact URL matches, so the same page with a different `#section` or query string counts as a different tab.
- `tab.lastAccessed` needs Chrome or Edge 121 or later. Older browsers do not report it, so the age rule closes nothing there.
- Closed tabs can be reopened from the browser's history, but the extension has no undo of its own.
- Tab groups are Chromium only. In Firefox the group button is hidden and the rest works.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/tab-tidy) to start.

## License

MIT
