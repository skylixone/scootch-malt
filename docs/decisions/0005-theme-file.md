# 0005: One fork-owned theme file

Date: 2026-12-10
Status: Accepted

## Context

Scootch's visual values are a `--sc-*` token set at the top of `src/scootch.css`, followed by 3,700 lines of component rules that read those tokens. Upstream also writes an inlined copy into `src/styles.js` on every release. The fork adds `layers.css`, and later a value-entry layer, whose values sit in the same token space.

A developer who wants to adjust the look has to know which of these files owns a value. Upstream files are replaced on sync, so changing a value there is temporary. The fork rule is that new CSS lives in `src/fork/*.css` and that `build-css.mjs` joins those files after upstream.

The task is a single-stop-shop CSS file that a developer can edit and see the result immediately, with the values grouped by meaning rather than by component.

## Decision

1. Add `src/fork/theme.css`. It owns every `--sc-*` token that upstream reads, plus a small set of component tokens for values that upstream hard-codes.
2. Structure the file by the DTCG model: primitives (colour groups, type, space), semantic roles (surface, text, state), derived tokens (shadows, aliases), then component geometry. Numbered headings make the groups navigable.
3. Make the theme the last fork stylesheet in the build. `build-css.mjs` keeps the other fork files in name order and moves `theme.css` after them, so a future fork file cannot accidentally override the theme.
4. Import `theme.css` in the demo as normal CSS, not with `?inline`. Vite's stylesheet HMR then updates an open page while a value is edited.
5. Win over the demo's runtime-injected upstream copy with specificity: `:root:root`, `[data-theme][data-theme]`, doubled light and dark attribute selectors, and `:root:root` in the reduced-motion block. Source order alone is not enough in the demo.
6. Add `?theme` to the demo. It opens the side panel, the surface a theme edit is judged against, without changing the default bar layout or the existing UI tests.
7. Guard the contract with `test/theme.test.mjs`: every upstream token is defined, light and dark define the same inputs, the sections exist, derived tokens read inputs, braces balance, and there is no `!important`.
8. Cover the visible behaviour with `test/ui/theme.spec.js`: tokens reach the panel, Layers and width; a live inline edit changes the UI; a dark panel and a light panel on a dark page keep their own inputs; reduced motion zeroes the durations.

## Alternatives

- Edit the token block in `src/scootch.css`. Forbidden, and a sync erases it.
- Override only a handful of top-level values and leave the rest upstream. Smaller, but not a single stop: the developer still has to hunt for the token that owns a value, and many tokens have no override.
- Add a JS theme provider that writes CSS variables at runtime. More machinery, and a CSS file is the surface the task asks for. It also separates the value from the live-edit path.
- Put the theme in a cascade layer. Upstream CSS is unlayered, and unlayered declarations beat layered ones; the theme would lose. Layering upstream would need an edit to upstream's build, which the fork does not own.
- Append `theme.css` after the runtime upstream copy in the demo, like the value-entry layer. That works for the demo, but it gives up stylesheet HMR or needs a custom HMR accept. The specificity route keeps a plain CSS import.

## Consequences

- Upstream token changes no longer reach the fork's look. That is the point of a theme, but a sync must diff the token block. The unit test fails when upstream adds a token, which turns the sync into an intentional decision.
- Light and dark inputs are duplicated. They must stay in step; the test checks it.
- The theme scopes use unusual doubled selectors. The reason is documented in the file header and `docs/theme.md`; a reader who removes them breaks the demo's live edit.
- Every `--sc-*` token is defined in one fork file, so a fork CSS rule that adds a token must also add it here or the coverage test fails.
- A handful of component constants remain out of reach (dock width, z-index, some colour-picker lengths). They are listed in `docs/theme.md`; group 08 is the place to add an override if one becomes a frequent adjustment.
- The default values reproduce the current UI. The refactor was checked by comparing computed styles with and without the theme in light and dark, at 1440 and 1024. The before and after screenshots are therefore identical; they are visual evidence that the move did not change anything. A later edit to the defaults is expected to differ.
