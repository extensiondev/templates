# Working on this extension

This is a browser extension whose files the browser loads as they are. `src/manifest.json` is the source of truth, and the `src` folder is the whole extension: there is no package manifest, no install step and no build step. [Extension.js](https://extension.js.org) can still run and build it.

## Keep it free of a build step

A project made only of files a browser loads as they are can be changed from a chat without an approval page for build code. Keep it that way:

- Add only pages, stylesheets, scripts ending in `.js` or `.mjs`, images, fonts, JSON, Markdown and text files.
- Add no `package.json`, lockfile, `tsconfig.json`, `extension.config.*` or other `*.config.*` file, and no file or folder whose name starts with a dot.
- Write no TypeScript, JSX or framework components, and no `import` of a package by name.
- In `src/manifest.json`, keep `manifest_version` a number, add no `key` or `update_url`, and use no browser-prefixed keys such as `"firefox:..."`: a browser reads the manifest as it is and ignores them.
- A content script cannot use `import`. Share code the way `settings.js` does: put it on `globalThis` and list the file before the script that uses it, in the manifest's `js` list or in a page's `<script>` tags.

## Commands

- Load the `src` folder as an unpacked extension, or run `npx extension dev` from this folder to open a browser with the extension and reload it on every edit.
- `npx extension build --browser=chrome,firefox --zip` writes a ZIP file for each store to `dist/`.

## Run and check it without opening a window

1. Run `npx extension doctor`. If a dev session is already running, use it and go to step 3.
2. Otherwise start `npx extension dev --allow-control` as a background process with `EXTENSION_HEADLESS=1` in its environment. To compile without any browser, use `--no-browser` instead.
3. Run `npx extension dev --wait --output json`. It starts nothing: it waits for that session to be ready, prints the result and exits. For a browser other than Chromium, pass the same `--browser` to every command.
4. Read runtime errors with `npx extension logs --level=error`. `--allow-control` also allows `npx extension storage get`, and `npx extension open popup` (or `options`) when the manifest declares one.
5. Stop the background process you started when you finish.

## Rules

- Never run the extension on a person's own browser profile: do not pass `--profile`, and leave the profile to Extension.js.
- Never edit `dist/`. Change the source and build again.
- `npx extension docs` saves the Extension.js docs into the project. Online, start at https://extension.js.org/llms.txt.
