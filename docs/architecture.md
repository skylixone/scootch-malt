# Architecture

This document describes the parts a feature is likely to touch. Read it with `AGENTS.md`.

## The shell

`src/Scootch.jsx` owns the state that the page sees:

- `active`: Scootch is open. The pill, the side panel or the bottom bar decides this.
- `selected`: the page element under inspection.
- `changes` and `notes`: live adjustments and saved notes.
- `rulers`, `docked`, `layers`: views stored in the browser.
- `drawing`: the page is in sketch mode.
- `bar`: the bottom-bar layout. `false` means the side-panel layout.

Fork code lives in `src/fork/`. `Scootch.jsx` imports it and passes state down. Keep the integration to a small number of lines.

## The two layouts

`bar = true` is the bottom-bar layout. The bar sits at the bottom centre. The panel is a floating card at the top right. It shows only when there is something to show, unless it is docked.

`bar = false` is the side-panel layout. The panel is always in the top right when Scootch is open. It has a bar, tabs, a body and a footer.

`docked` is independent of the layout. A docked panel takes the right edge at full height. The page narrows beside it.

## Panel geometry

- `floatingStyle(panelPos)` places the floating panel.
- `panelPlacement` places the panel from the pill.
- `panelShows` decides whether the bottom-bar layout shows a panel.
- `isDocked` decides whether the panel takes page width.
- `shiftDock` is the width the page gives up.
- `shiftMedia(shiftDock)` moves the page's media queries, so the page lays out as it would in a narrower window.
- `DockHandle` resizes the dock.

Any feature that hides or moves the panel must keep these values consistent. A hidden docked panel must not leave page margin behind.

## Layers

`src/fork/Layers.jsx` renders the page DOM as a tree.

- The root is `document.body`.
- Scootch's own nodes are filtered out with `[data-scootch]`.
- Rows are flattened from the expanded set. Indentation comes from depth.
- A MutationObserver rebuilds the rows once per frame when the page changes.
- A selection from the page opens the ancestors and scrolls the row into view.
- A row click selects the element in the same way as a page click.
- A row hover outlines the element with a fixed overlay. The overlay follows scrolling every frame.

The tree is read-only. It does not rename, reorder, hide or lock anything.

## Value-entry controls

The inspector's number, text, unit and comment controls are a fork layer in `src/fork/`:

- `TokenField.jsx`, `Spacing.jsx`, `Comments.jsx` and `NumberField.jsx` are copies of the vendored components with the state, validation, keyboard and ARIA changes. `Scootch.jsx` and `Notes.jsx` import the copies; `src/system/*` stays untouched.
- `CommentFold.jsx` folds the panel's Comment section to its heading by default. Opening it, or opening a note from its marker, shows the threads and puts the caret in the first field. The fold is not persisted; every picked element starts folded.
- The state channel is `data-provenance` (`unset`, `computed`, `inherited`, `token`, `matches`, `raw`, `locked`), plus `data-invalid`, `data-changed` and `data-locked`. `data-tone` is kept for the rest of the panel.
- `src/fork/inputs.css` carries the state palette, 2 px focus rings, 24 px hit areas and forced-colours rules. The build joins it after upstream CSS.
- The demo's before/after switch (`demo/main.jsx`, `demo/inputs-before.css`) is temporary and demo-only. The package gets the after state.
- Decision record: `docs/decisions/0004-value-entry-controls.md` and `0005-collapsed-comment.md`; audit: `docs/audits/2026-12-09-inputs.md`.

## Theme

`src/fork/theme.css` owns the visual values: every `--sc-*` token that upstream reads, plus the component tokens for values upstream hard-codes (the Layers width and the edge inset). It groups values as shape, space, type, motion, light colour, dark colour, derived tokens, component geometry and preferences. `docs/theme.md` is the editing guide; `docs/decisions/0006-theme-file.md` records why it exists.

The file wins over upstream by specificity, not source order. The demo injects the upstream stylesheet at runtime, after a normal CSS import, so the theme uses `:root:root`, `[data-theme][data-theme]` and doubled light/dark attribute selectors. The same selectors also keep a light panel on a dark page light, and the reverse.

`theme.css` is imported directly by `demo/main.jsx`, which gives Vite's stylesheet HMR while a value is edited. In the package, `scripts/build-css.mjs` joins it after upstream and the other fork stylesheets. The demo's `?theme` view opens the side panel for live editing.

`test/theme.test.mjs` guards the token contract. It fails when upstream adds a token that the theme does not define, or when the light and dark inputs drift apart.

## The CSS build

Upstream ships `src/scootch.css` and an inlined copy in `src/styles.js`. Both are written out on upstream releases. Fork CSS must not live in either file.

`scripts/build-css.mjs` runs after `tsc`:

1. Read `src/scootch.css` and every `src/fork/*.css`; the others stay in name order, `theme.css` goes last.
2. Join them.
3. Write `dist/scootch.css`.
4. Replace the `export const CSS` line in `dist/styles.js` with the joined CSS.
5. Check that both dist files hold the joined CSS, or fail the build.

The demo imports the source CSS files directly, except `src/fork/inputs.css`: the demo appends that layer after the runtime-injected upstream stylesheet, because `useStyles` inserts upstream CSS after a normal import. A package consumer receives the dist form, where the component injects the joined CSS.

## Testing

- Unit tests in `test/` cover tokens, controls and the notes server.
- Playwright tests in `test/ui/` use the demo app and a `webServer` entry on port 5199.
- A UI feature needs at least one Playwright spec for its visible behavior and its state after reload.

## Upstream boundary

Upstream files: `src/system/*`, `src/scootch.css`, `src/styles.js`, most of `src/Scootch.jsx`, `server/*`, `scripts/add-extensions.mjs`.

Fork files: `src/fork/*`, `demo/*`, `docs/*`, `AGENTS.md`, `scripts/build-css.mjs`.

Sync upstream on a `sync/upstream-YYYY-MM-DD` branch with a merge PR. Never rebase `main`. Never push tags. The fork's Publish workflow is disabled.
