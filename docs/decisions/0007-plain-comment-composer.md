# 0007: A plain comment composer

Date: 2026-12-12
Status: accepted
Supersedes: the composer's visible label, hint and outer boundary in [0004](0004-value-entry-controls.md)
Related: [0005](0005-collapsed-comment.md), the fold that contains the composer

## Context

0004 gave the comment composer a visible "New comment" label, a persistent "Enter saves. Shift+Enter adds a line." hint, an outer boundary, a Save button and an inline error. That made the composer legible when it was always open. The composer now sits behind a fold, so its closed state is already compact, but the open state still has three frames: the pinned section, the composer shell and the textarea.

The label repeats the placeholder. The hint repeats the Save action and the Enter path. The outer boundary is a second rectangle around a field that already has a boundary. All three cost vertical space in a 344 px panel and add chrome around a single action.

## Decision

1. Remove the visible "New comment" label and the "Enter saves. Shift+Enter adds a line." hint.
2. Keep the accessible name with `aria-label="New comment"`. Keep the placeholder, which says "Add a note. Enter to save", as the visible prompt.
3. Remove the composer shell: no padding, border, radius or fill. The textarea keeps its 1 px boundary (3.9:1 against the panel) and its 2 px focus ring.
4. Keep the Save note action, its 24 px target, the polite status and the Enter / Shift+Enter behaviour.
5. Move the invalid state to the textarea. Keep the inline error text.
6. Leave the before/after demo switch in place. Its before side already hid the label, hint and actions; the after side now has no label or hint and one boundary.

## Why the input border stays

A borderless input filled with `--sc-grey-5` on a white panel is about 1.08:1, below the 3:1 that WCAG 1.4.11 asks of a control boundary. The input border is the one boundary that carries the control. Removing it would make the field disappear at rest; the focus ring only exists while focused.

## Alternatives

- Keep the label but hide it visually. That is more markup for the same accessible name that `aria-label` gives.
- Remove both the composer shell and the input border. It saves one more pixel line but loses the field boundary at rest.
- Put Save inside the input. It needs more layout code and gives a smaller target than the separate 24 px button.

## Consequences

- The composer is 82 px instead of 142 px at 1440 and 1024; the open panel is 653 px instead of 713 px.
- The Shift+Enter instruction is no longer visible. Enter to save is in the placeholder and Shift+Enter still works. A hint can return if testing shows it is missed.
- The audit's F03 rows for the visible label and hint describe the 2026-12-09 state. This ADR supersedes that part; the accessible name, boundary, focus ring and Save action remain.
- A screen reader user hears "New comment" from the aria-label, not from a visible label. The placeholder is not the name.
