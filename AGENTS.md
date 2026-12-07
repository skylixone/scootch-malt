# AGENTS.md

Read this before you change Scootch Malt.

## What this repo is

Scootch Malt is a fork of [saniaio/scootch](https://github.com/saniaio/scootch). Upstream is a design QA inspector for React apps. The fork adds a Figma-style Layers panel. The package name is still `scootch`, so the upstream diff and imports stay compatible.

## Commands

| Command | What it does |
| --- | --- |
| `npm ci` | Install. If npm reports a cache permission error, run `npm ci --cache .npm-cache`. |
| `npm run demo` | Start the demo app at http://127.0.0.1:5199. |
| `npm test` | Run the unit tests. |
| `npm run test:ui` | Run the Playwright tests. Added with the UI harness. |
| `npm run build` | Compile, add .js extensions, and inline the CSS into dist. |

## Layout

- `src/Scootch.jsx`: the shell, panel layout, selection, notes and shortcuts. Keep changes here small.
- `src/fork/`: all fork code. `Layers.jsx`, `icons.jsx`, `layers.css`, `persist.js`.
- `src/system/`: the vendored design system. Never edit it.
- `src/scootch.css` and `src/styles.js`: upstream styles. Never edit them.
- `scripts/build-css.mjs`: joins upstream and fork CSS, then writes `dist/scootch.css` and `dist/styles.js`.
- `demo/`: the fixture app. Use it for manual checks and Playwright.
- `test/`: unit tests.
- `test/ui/`: Playwright specs.

## Rules

- One feature per branch and PR. Use conventional commits.
- Do not push to main.
- Do not reformat upstream files. Keep the diff surgical.
- Put new CSS in `src/fork/*.css`. Put fork-only icons in `src/fork/icons.jsx`.
- Import fork code from `./fork/...`.
- Edit an upstream file only for an integration point, and keep that edit small.
- Run `npm run build` after a CSS change. The build must put fork CSS in dist.
- Add an ADR in `docs/decisions/` when a decision is not obvious.
- Add before and after screenshots for UI changes.

## Traps

- `src/styles.js` holds an inlined copy of the CSS. The build corrects `dist/styles.js`, not the source copy. Do not edit the source copy.
- The comment box takes focus after a selection. Shift shortcuts do not fire while it has focus. Use the bar buttons instead.
- The Layers row hover uses `pointerover` and `pointerout`, not `mouseenter` and `mouseleave`. React synthetic enter can miss after a same-root re-render.
- The bottom-bar layout is already the minimized state. Panel collapse applies to the side-panel layout and the Layers overlay.
- The docked layout uses `shiftDock` and `shiftMedia`. A layout change must reset both.
- `PanelBar` is shared by both layouts and the specimen. Keep new props optional.
- The demo starts in the bar layout. For the side layout, set localStorage `scootch-settings` to `{"layout":"panel"}`, or use Settings.

## Checks before a PR

1. `npm test`
2. `npm run build`
3. `grep sc-layers dist/styles.js` (or the equivalent check for your feature)
4. `npm run test:ui` when the harness is merged
5. Screenshots at 1440 and 1024 for UI work
