# Theme

`src/fork/theme.css` is the one file for Scootch's look. It defines every `--sc-*` token that the vendored stylesheet reads, plus the few component values that upstream does not expose. Change a value, save the file, and the open demo updates in place.

## Live edit

```sh
npm run demo
```

Open <http://127.0.0.1:5199/?theme>. The side panel is open. Select a page element, or open Layers, to fill the panel. Edit `src/fork/theme.css` and save: Vite swaps the stylesheet without a reload.

Without `?theme` the demo keeps its usual bar layout. Click any element to open the panel there too.

The theme is imported as normal CSS in `demo/main.jsx`, not as an inlined string, because Vite's stylesheet HMR is what makes the live edit work. The package build joins `theme.css` after upstream CSS and the other fork stylesheets, so a consumer gets the same result without the demo's ordering work.

## What is where

| Group | What you change |
| --- | --- |
| 01 Shape | `--sc-roundness`, `--sc-radius-*`, `--sc-border-width` |
| 02 Space and density | `--sc-space-*`, control heights, padding, hit size |
| 03 Typography | families, weights, line height, `--sc-text-*` shorthands |
| 04 Motion | durations and easing curves |
| 05 Colour: light | accent, surfaces, text, neutral ramp, overlays, checkerboard |
| 06 Colour: dark | the same inputs for a panel or page in dark |
| 07 Derived tokens | shadows and aliases; do not edit unless you add one |
| 08 Component geometry | panel, menu and Layers widths, edge inset, `color-scheme` |
| 09 Preferences | reduced-motion override |

The file starts with the values a designer reaches for most: `--sc-accent-base`, `--sc-surface`, `--sc-primary`, `--sc-font-primary`, `--sc-roundness`, `--sc-size-344`, `--sc-layers-width` and the spacing scale.

## Recipes

Accent. In light, `--sc-accent` follows `--sc-accent-base`. In dark, `--sc-accent` is a separate, darker value; change both when you change the brand. `--sc-accent` is the fill and focus colour; `--sc-accent-base` is the stronger brand colour used for selected Layers rows in dark.

Panel surface. Change `--sc-surface` and `--sc-surface-raised` in both groups. `--sc-background` is the page-side background used by the layout diagram and the selected-item ring.

Neutral ramp. In light, the six `--sc-grey-*` values are explicit. In dark, they are mixed from `--sc-primary` and `--sc-surface`, so change those two first and the ramp follows.

Radius. `--sc-roundness: 1` is the shipped shape. `2` turns 6 px and 8 px controls into pills; values between interpolate. For exact control, set `--sc-radius-2/4/6/8/12` directly and leave `--sc-roundness` alone.

Density. Change `--sc-size-control-regular` and the space scale. The 32 px control height is shared by fields, rows and buttons; changing it also moves the pill radius.

Widths. `--sc-size-344` is the side panel. `--sc-layers-width` is the Layers overlay, including its viewport clamp. `--sc-size-panel` is the colour picker and menu width.

Typography. Scootch ships no fonts. `--sc-font-primary` and `--sc-font-secondary` are font stacks that use a page font when present and the OS otherwise. The composite `--sc-text-*` values are weight / size / line-height / family; change the size in the composite if you need a size that the scale does not carry.

## Light and dark

A theme scope is the root, any element with `data-theme`, or a portal with the panel theme. The panel, bar, Layers and specimen can each carry their own `data-theme`, so a light panel on a dark page keeps the light inputs, and the reverse. The page's own marks (rulers, guides, markers, hover boxes) take the page theme.

The light group matches `:root:root`, `[data-theme='light'][data-theme='light']` and the light portal. The dark group matches the page's dark signals (`html[data-theme='dark']`, `html.dark`, `html[data-scootch-page='dark']`), a dark element, and the dark portal. The doubled selectors are not decoration: the demo injects the upstream stylesheet at runtime, after a normal CSS import, and the theme must win by specificity rather than source order.

The derived group is repeated for every scope. A `var()` in a custom property resolves where the property is declared, so a panel that changes its theme must also re-declare the derived tokens. That is why the block uses `[data-theme][data-theme]`; do not collapse it to `:root`.

## What is not here

A few visual values are not tokens in the vendored stylesheet:

- The dock width range (320–420 px) and its default are JavaScript constants in `src/Scootch.jsx`.
- Placement offsets, z-index values and the colour picker's internal 148 px / 200 px / 560 px limits are hard-coded in CSS rules.
- The demo page has its own styles in `demo/demo.css`. The theme does not touch the host page.

If one of these becomes a frequent adjustment, add a token here and a small override rule in group 08. Keep the override list short; the rest of the UI already reads tokens.

## Checks

`npm test` includes `test/theme.test.mjs`. It fails when upstream adds a token that the theme does not define, when light and dark drift apart, or when the semantic sections disappear. `test/ui/theme.spec.js` covers the panel, Layers, live edit, the light/dark scopes and reduced motion.

After a theme change:

```sh
npm test
npm run build
npm run test:ui
```

The build must print a byte count that includes the theme, and `grep sc-layers-width dist/scootch.css` must find the component token.

## References

The grouping follows the [Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/2025.10/format/): groups are named by purpose, a token may alias another token, and the file is the source of truth. The comments in `theme.css` stand in for the format's `$description`, because the file ships as CSS. The native-control rule uses [`color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme). The role split (surface, text, border, state) follows the same idea as [Material Design 3 tokens](https://m3.material.io/foundations/design-tokens/overview).
