# extension.dev templates

extension.dev's own purpose templates and themes. Each template does one job well and is a very useful starting point for it, not a finished product: open it, change it, and ship your own version.

## Shelves

- **Purpose templates** do one job on the web, such as hiding the parts of a site you do not want to see. Each README says what the template can read.
- **Themes** paint the browser frame, toolbar, tabs and new tab page. A theme runs no code.

| Template | Shelf | Job |
| --- | --- | --- |
| [ai-chat-companion](templates/ai-chat-companion) | purpose | A side panel chat about the current page, using your own API key for the AI provider you pick. |
| [ask-this-page](templates/ask-this-page) | purpose | A side panel that summarizes the page you are on or answers your questions about it, using your own Anthropic API key. |
| [clean-up-youtube](templates/clean-up-youtube) | purpose | Hides YouTube Shorts, the suggested videos sidebar and comments, with three switches in a popup. |
| [clip-to-markdown](templates/clip-to-markdown) | purpose | Turns the selection or the whole article on a page into Markdown, then copies it or saves a .md file. |
| [declutter-reddit](templates/declutter-reddit) | purpose | Hides promoted posts, the sidebar, Recommended, Popular and chat on Reddit, each behind its own switch. |
| [focus-gate](templates/focus-gate) | purpose | Puts a short countdown gate in front of the sites you list, with a popup switch to turn focus on or off. |
| [form-replay](templates/form-replay) | purpose | Records the values of a form on the current page and fills them back later on the same site, from a popup. |
| [gmail-quick-replies](templates/gmail-quick-replies) | purpose | Adds a Quick replies button to Gmail's reply box that inserts your saved snippets at the cursor. |
| [hide-private-data](templates/hide-private-data) | purpose | Hides emails, phone numbers and card numbers on every page behind one switch in a popup. |
| [hn-your-way](templates/hn-your-way) | purpose | Mutes Hacker News stories by keyword or domain, highlights the ones you watch, and lets you collapse any top level comment thread. |
| [license-check](templates/license-check) | purpose | Checks a license key against your own server and unlocks a paid feature in the popup, with a demo mode that needs no account. |
| [linkedin-profile-notes](templates/linkedin-profile-notes) | purpose | Adds private notes and tags to LinkedIn profiles, kept in your browser and exportable as JSON. |
| [pause-distracting-sites](templates/pause-distracting-sites) | purpose | Puts a short countdown in front of the sites you list, with a popup switch to turn it on or off. No build step. |
| [pull-request-helper](templates/pull-request-helper) | purpose | Lists the changed files on a GitHub pull request and lets you mark each one as reviewed. |
| [quiet-youtube](templates/quiet-youtube) | purpose | Hides YouTube Shorts, the suggested videos and comments, with a switch for each in a popup. No build step. |
| [salesforce-record-notes](templates/salesforce-record-notes) | purpose | Keeps a private note for each Salesforce record in a side panel, saved only in your browser. |
| [tab-counter](templates/tab-counter) | purpose | Shows how many tabs are open in the current window on the toolbar button, with the count in a small popup. No build step. |
| [tab-tidy](templates/tab-tidy) | purpose | Lists the current window's tabs by site, closes duplicate and unused tabs, and groups tabs by site into tab groups. |
| [ticket-actions](templates/ticket-actions) | purpose | Adds an action bar to Jira and Zendesk tickets: copy a Markdown link or a short summary, or open the ticket in a new tab. |
| [word-saver](templates/word-saver) | purpose | Saves a word you select on any page with its sentence, and lists your words in a popup with search, CSV export and delete. |
| [youtube-notes](templates/youtube-notes) | purpose | Shows a YouTube video's transcript in a side panel and keeps timestamped notes for each video. |
| [theme](templates/theme) | theme | Paints the browser frame, toolbar, tabs and new tab page in your colors on Chrome, Edge and Firefox. |

## Create from a template

Start from a template in the console at [extension.dev](https://www.extension.dev). It copies the template into a new project of yours. A public create link is coming later.

## Layout

```
templates/<slug>/
  README.md             what it does, what it can read, and what to change first
  STORE.md              store listing material, with TODO lines the owner fills in
  template.meta.json    catalog fields, including the purpose fields below
  src/manifest.json     the extension's manifest
  extension.config.js   Extension.js config (not in a no-build template)
  package.json          exact pinned dependencies (not in a no-build template)
  screenshot.png        the picture the catalog shows
templates-meta.json     the generated catalog every extension.dev surface reads
templates-meta.d.ts     its TypeScript types
scripts/                the catalog generator, the checks and the build
```

A folder under `templates/` is a template when it holds a `package.json` or a `src/manifest.json`.

### No-build templates

A no-build template has no `package.json`: every file in its folder is one a browser loads as it is, so a person can change it from a chat and load `src/` with no install or build. Its folder holds only pages, stylesheets, scripts, images, fonts, JSON, Markdown and text files, with no dotfile, lockfile, `tsconfig.json`, `extension.config.*` or other `*.config.*` file, and its manifest uses no browser-prefixed keys, `key` or `update_url`. The rule in `scripts/lib/planable.mjs` is the one extension.dev uses to decide that a project's first edit needs no approval page, and the generator refuses a template with no `package.json` that breaks it. `pnpm run build:templates` builds such a template from a copy outside the repository, with the root's Extension.js.

`templates-meta.json` uses the same version 2 schema as the Extension.js templates catalog, plus the fields below, read from each `template.meta.json`:

| Field | Meaning |
| --- | --- |
| `purpose` | The template's job, in one sentence. |
| `makeItYours` | Three prompts that change the template into your own extension. |
| `selectors` | The file that holds the page selectors, or `null` (always `null` for a theme). |
| `standIn` | The stand-in page the template runs against, or `null`. |
| `standInUrl` | The address the stand-in page is shown at, or `null` when there is no stand-in. |
| `standInSha256` | The stand-in file's SHA-256, which the generator works out. |
| `opensOnStandIn` | `true` when the template works only on a page, with no popup, side panel, new tab or devtools panel, so a preview opens on its stand-in. The generator works it out from the manifest. |
| `target` | The site the template works on, such as `YouTube`, or `null` when it works on any page. |
| `shelf` | `purpose` or `theme`. |
| `builtWith` | The extension.dev product that made it, `mcp` or `chatgpt-app`, or `null`. |
| `planable` | `true` when every file in the template's folder passes the no-build rule above. The generator works it out from the files. |
| `heroOrder` | Optional. The template's place, from 1, in the templates.extension.dev hero carousel; `null` when it is not there. Places run 1 to n with no gap. |

## Work on the templates

Node 22 or later and pnpm, at the version `package.json` names.

```bash
pnpm install
pnpm run generate          # rewrite templates-meta.json after changing a template
pnpm run check             # every check CI runs
pnpm run build:templates   # build every template for chrome, firefox and edge
```

To work on one template, run `pnpm exec extension dev` from its folder.

## Checks

`pnpm run check` runs each of these, and CI runs them on every pull request:

- Every `.json` file is strict JSON.
- Every dependency is pinned to an exact version, and each template pins the same Extension.js version as the root.
- Every template ships a tracked `screenshot.png` of at least 640x400.
- Every `template.meta.json` carries the purpose fields above.
- No manifest declares `data_collection_permissions`: the owner declares it to Mozilla.
- Every stand-in page loads nothing: no scripts, no outside addresses, and links only to fragments.
- Every README has a "What to change first" section, and every purpose template's README has a "What it can read" section.
- `templates-meta.json` matches what the generator writes.

## Add a template

1. Add `templates/<slug>/` with the files in the layout above.
2. Run `pnpm install`, `pnpm run generate`, `pnpm run check` and `pnpm run build:templates`.
3. Open a pull request. It merges once CI is green.
