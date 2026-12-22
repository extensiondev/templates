# Chess puzzle new tab

> Replaces the new tab page with the Lichess daily chess puzzle, played right on the page.

A browser extension template with one job. Open a new tab and today's Lichess puzzle is waiting on a board. Click a piece, then the square to move it to. A right move is played and the other side answers; a wrong one says try again. "Hint" marks the piece to move, "Start over" resets the puzzle, and "Open on Lichess" opens it there. The puzzle is fetched once a day and your progress is kept until tomorrow's.

It is written in TypeScript on Manifest V3, with no framework, and builds for Chrome, Firefox and Edge with [Extension.js](https://extension.js.org).

## What it can read

The extension reads nothing from your pages and has no content script. Its only network request is one call a day to the public Lichess daily puzzle API (`lichess.org/api/puzzle/daily`), which needs no account and no key; Lichess allows the call from any page, so the extension needs no host permission.

Today's puzzle and how far you got are saved in the browser's extension storage (`storage.local`, never synced).

## How it works

| File | What it does |
| --- | --- |
| `src/puzzle.ts` | Fetches the daily puzzle once a day and keeps it and your progress in `storage.local`. |
| `src/board.ts` | A small board: reads a FEN position and plays moves in UCI form, including castling, en passant and promotion. |
| `src/newtab/` | The new tab page: the board, the moves, the hint and the link to Lichess. |
| `src/background.ts` | Opens a new tab when the toolbar button is clicked. |

## What to change first

The three things people most often change:

1. **Which puzzle.** `DAILY_URL` in `src/puzzle.ts` is the daily puzzle. Lichess's puzzle API also serves a puzzle by id; fetch a new one on every tab instead of once a day by dropping the `day` check.
2. **The board's look.** The square colors, piece size and highlights are in `src/newtab/styles.css`, and the pieces are the Unicode glyphs in `GLYPH` in `src/board.ts`.
3. **The name.** The name and description live in `src/manifest.json`, and the icons in `src/images/`.

## Known limits

- Only the puzzle's own solution counts as right. When a position has a second winning move, the board still asks for the one Lichess chose.
- The board does not check whether a move is legal; it only compares it with the solution.
- Promotions always use the piece in the solution.
- A browser allows one new tab page; installing this one replaces any other.
- Firefox requires version 127 or later.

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

[extension.dev](https://www.extension.dev) builds the extension for each browser, gives you a link to share and sends it to the stores. Press **Deploy** on [this template's page](https://templates.extension.dev/chess-puzzle-new-tab) to start.

## License

MIT
