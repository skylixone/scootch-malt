# Theme screenshots

The demo at `/?theme`, side panel open, Layers open, `main.main` selected. The viewport is 1440 × 900 and 1024 × 800.

- `before/` is the same page with the `src/fork/theme.css` stylesheet removed. It is upstream's defaults.
- `after/` is the theme loaded. Every pair is pixel-identical except one antialiased pixel in light 1440, which is the evidence that moving the values did not change the look.
- `light-1440-live-edit.png` and the other `*-live-edit.png` files show a temporary override: a warm accent, a smaller radius, a wider panel and a wider Layers overlay. The override is injected in the page, not stored in the repository. It shows what a live edit looks like. The shipped theme keeps the values in `src/fork/theme.css`.
