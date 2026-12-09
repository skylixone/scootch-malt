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

## The panel fold

The side-panel layout and the Layers overlay fold into their heading (`src/fork/useCollapsedPanel.js`). The body stays mounted under `hidden`, so comments, the open tab and the tree's expansion survive.

- The fold is remembered per panel: `scootch-panel-collapsed` and `scootch-layers-collapsed`.
- The bar layout and the embedded panel pass `enabled = false`: they do not fold, but the saved state is kept.
- A folded docked panel is not docked: `isDocked` is false, so `shiftDock` is 0, `shiftMedia(0)` runs, `DockHandle` is gone and the page margin is 0. The `docked` setting stays true, so unfolding docks again at the stored width.
- A folded floating panel keeps its top and left. A folded docked panel returns to the CSS top-right spot and the floating width.

The inspector's body is a `.sc-panel-body` wrapper with `display: contents`. It adds no box while shown, so the panel's existing flex layout is unchanged.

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

## The CSS build

Upstream ships `src/scootch.css` and an inlined copy in `src/styles.js`. Both are written out on upstream releases. Fork CSS must not live in either file.

`scripts/build-css.mjs` runs after `tsc`:

1. Read `src/scootch.css` and every `src/fork/*.css` in sorted order.
2. Join them.
3. Write `dist/scootch.css`.
4. Replace the `export const CSS` line in `dist/styles.js` with the joined CSS.
5. Check that both dist files hold the joined CSS, or fail the build.

The demo imports the source CSS files directly. A package consumer receives the dist form, where the component injects the joined CSS.

## Testing

- Unit tests in `test/` cover tokens, controls and the notes server.
- Playwright tests in `test/ui/` use the demo app and a `webServer` entry on port 5199.
- A UI feature needs at least one Playwright spec for its visible behavior and its state after reload.

## Upstream boundary

Upstream files: `src/system/*`, `src/scootch.css`, `src/styles.js`, most of `src/Scootch.jsx`, `server/*`, `scripts/add-extensions.mjs`.

Fork files: `src/fork/*`, `demo/*`, `docs/*`, `AGENTS.md`, `scripts/build-css.mjs`.

Sync upstream on a `sync/upstream-YYYY-MM-DD` branch with a merge PR. Never rebase `main`. Never push tags. The fork's Publish workflow is disabled.
