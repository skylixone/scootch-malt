# Input audit screenshots

This directory holds the before/after matrix for the value-entry audit. The audit itself is at [docs/audits/2026-12-09-inputs.md](../../audits/2026-12-09-inputs.md).

- `before/` is the demo-only visual snapshot (`?inputs=before`). It flips the same state set back to the 9b8026e representation.
- `before/evidence/` is the original audit evidence captured on `main` (9b8026e) before any change: computed colours, focus, the token popup, forced colours and docked 320.
- `after/` is the branch at 1440 x 900, 1024 x 768, light and dark, with the same states.
- The demo switch is temporary and is removed after review. Structural before screenshots (labels, hint, save button) come from `before/evidence/`; the switch is visual only.

## Light, 1440 px

| Control / state | Before | After |
| --- | --- | --- |
| Spacing: idle | [before](before/light-1440-spacing-idle.png) | [after](after/light-1440-spacing-idle.png) |
| Spacing: hover | [before](before/light-1440-spacing-hover.png) | [after](after/light-1440-spacing-hover.png) |
| Spacing: focus | [before](before/light-1440-spacing-focus.png) | [after](after/light-1440-spacing-focus.png) |
| Spacing: editing | [before](before/light-1440-spacing-editing.png) | [after](after/light-1440-spacing-editing.png) |
| Spacing: invalid | [before](before/light-1440-spacing-invalid.png) | [after](after/light-1440-spacing-invalid.png) |
| Comment: idle | [before](before/light-1440-comment-idle.png) | [after](after/light-1440-comment-idle.png) |
| Comment: editing | [before](before/light-1440-comment-editing.png) | [after](after/light-1440-comment-editing.png) |

## Light, 1024 px

| Control / state | Before | After |
| --- | --- | --- |
| Spacing: idle | [before](before/light-1024-spacing-idle.png) | [after](after/light-1024-spacing-idle.png) |
| Spacing: hover | [before](before/light-1024-spacing-hover.png) | [after](after/light-1024-spacing-hover.png) |
| Spacing: focus | [before](before/light-1024-spacing-focus.png) | [after](after/light-1024-spacing-focus.png) |
| Spacing: editing | [before](before/light-1024-spacing-editing.png) | [after](after/light-1024-spacing-editing.png) |
| Spacing: invalid | [before](before/light-1024-spacing-invalid.png) | [after](after/light-1024-spacing-invalid.png) |
| Comment: idle | [before](before/light-1024-comment-idle.png) | [after](after/light-1024-comment-idle.png) |
| Comment: editing | [before](before/light-1024-comment-editing.png) | [after](after/light-1024-comment-editing.png) |

## Dark, 1440 px

| Control / state | Before | After |
| --- | --- | --- |
| Spacing: idle | [before](before/dark-1440-spacing-idle.png) | [after](after/dark-1440-spacing-idle.png) |
| Spacing: hover | [before](before/dark-1440-spacing-hover.png) | [after](after/dark-1440-spacing-hover.png) |
| Spacing: focus | [before](before/dark-1440-spacing-focus.png) | [after](after/dark-1440-spacing-focus.png) |
| Spacing: editing | [before](before/dark-1440-spacing-editing.png) | [after](after/dark-1440-spacing-editing.png) |
| Spacing: invalid | [before](before/dark-1440-spacing-invalid.png) | [after](after/dark-1440-spacing-invalid.png) |
| Comment: idle | [before](before/dark-1440-comment-idle.png) | [after](after/dark-1440-comment-idle.png) |
| Comment: editing | [before](before/dark-1440-comment-editing.png) | [after](after/dark-1440-comment-editing.png) |

## Dark, 1024 px

| Control / state | Before | After |
| --- | --- | --- |
| Spacing: idle | [before](before/dark-1024-spacing-idle.png) | [after](after/dark-1024-spacing-idle.png) |
| Spacing: hover | [before](before/dark-1024-spacing-hover.png) | [after](after/dark-1024-spacing-hover.png) |
| Spacing: focus | [before](before/dark-1024-spacing-focus.png) | [after](after/dark-1024-spacing-focus.png) |
| Spacing: editing | [before](before/dark-1024-spacing-editing.png) | [after](after/dark-1024-spacing-editing.png) |
| Spacing: invalid | [before](before/dark-1024-spacing-invalid.png) | [after](after/dark-1024-spacing-invalid.png) |
| Comment: idle | [before](before/dark-1024-comment-idle.png) | [after](after/dark-1024-comment-idle.png) |
| Comment: editing | [before](before/dark-1024-comment-editing.png) | [after](after/dark-1024-comment-editing.png) |

## Detail, after

The user-reported crops, reproduced with multi-digit spacing values.

| State | File |
| --- | --- |
| Box model, idle | [spacing-box-model-light-1440.png](after/spacing-box-model-light-1440.png) |
| Box model, margin left focused | [spacing-box-model-focus-light-1440.png](after/spacing-box-model-focus-light-1440.png) |
| Token field, inverted picker (light) | [type-token-field-light-1440.png](after/type-token-field-light-1440.png) |
| Token field, inverted picker (dark) | [type-token-field-dark-1440.png](after/type-token-field-dark-1440.png) |

## Stress states, after

| State | File |
| --- | --- |
| Forced colours, Spacing | [forced-colors-1440.png](after/forced-colors-1440.png) |
| Forced colours, Comment | [forced-colors-1440-comment.png](after/forced-colors-1440-comment.png) |
| Docked 320 px | [docked-320.png](after/docked-320.png) |
| 200% layout, 1440 (720 x 450) | [zoom200-720.png](after/zoom200-720.png) |
| 200% layout, 1024 (512 x 384) | [zoom200-512.png](after/zoom200-512.png) |
| Token popup | [token-popup-light-1440.png](before/evidence/token-popup-light-1440.png) (before) |

The before/after switch is checked by `test/ui/inputs.spec.js`; the contrast and axe checks use the rendered colours, not the token names.