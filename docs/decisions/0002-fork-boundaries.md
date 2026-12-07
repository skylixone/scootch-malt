# 0002: Fork code lives outside upstream files

Date: 2026-12-07
Status: Accepted

## Context

The first Layers commit added code to three upstream files:

- `src/system/icons.tsx` and `src/system/index.ts`: three icons.
- `src/scootch.css`: 164 lines of styles.

Those files are written out from the design system on upstream releases. The next sync would erase the feature. In addition, `src/styles.js` holds an inlined copy of the CSS. The commit did not update it, so `dist/styles.js` had no Layers styles. The demo looked correct because it imports `scootch.css` directly, but a package consumer would get an unstyled panel.

## Decision

1. All fork code lives in `src/fork/`: `Layers.jsx`, `icons.jsx`, `layers.css`, `persist.js`, and later panel code.
2. Upstream files stay unchanged, except for small integration points in `src/Scootch.jsx`.
3. `scripts/build-css.mjs` joins `src/scootch.css` and `src/fork/*.css`, writes `dist/scootch.css`, and inlines the same CSS into `dist/styles.js`.
4. The build fails if the inlined CSS does not match the joined CSS.
5. The demo imports `src/scootch.css` and each fork stylesheet.

## Alternatives

- Keep the edits in upstream files and resolve conflicts on every sync. This is fragile and easy to forget.
- Edit `src/styles.js` by hand. This is the same fragility, with a larger chance of a silent miss.
- Add a bundler for CSS. The package builds with `tsc` only. A small post-build script is enough.

## Consequences

- A new fork stylesheet is one file plus a build run. No upstream file changes.
- The source `src/styles.js` still holds the old CSS. Development relies on the demo's CSS imports. The dist package is correct.
- The build is stricter than before. A missing `export const CSS` line fails the build.
- Upstream syncs touch fewer files, and the fork diff stays readable.
