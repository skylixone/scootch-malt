# 0005: The Comment section starts folded

Date: 2026-12-10
Status: accepted
Depends on: `docs/decisions/0004-value-entry-controls.md`; the input audit open question F11

## Context

After the value-entry work, picking an element put the caret in the comment composer. That made "pick, type, Enter" fast, but it made the inspector slower for everything else:

- the values were reached only after Shift+Tab through every section;
- Shift shortcuts did not fire while the composer had focus;
- the pinned composer took 199 px of a 713 px panel at 1440 × 900, even when the user came to inspect values;
- a note opened from its marker had to be shown inside the composer area, so the note and the new-comment box shared the space.

The audit recommended landing focus on the panel heading or the selected element and focusing the composer only when the user chooses Comment. The input-audit PR kept the old autofocus to avoid a silent behaviour change and asked the product question. This is that follow-up.

The panel already folds its sections with `.sc-heading`, `.sc-fold` and `.sc-fold-icon`. The Comment section already used `.sc-section` and `.sc-heading`; it was the one section whose heading did not fold.

## Decision

1. The Comment section is a disclosure, folded by default for every selected element and every ruler guide. The section is keyed per element by `Scootch.jsx`, so a new pick always starts folded.
2. The heading uses the existing section pattern: the whole row folds, the chevron points down when folded, and the button carries `aria-expanded` and `aria-controls`. The visible label carries the note count when notes exist: `Comment (2)`.
3. The folded body stays mounted and is hidden by `hidden` and `data-collapsed`. A draft survives a fold; hidden fields are not focusable and are out of the accessibility tree.
4. Opening the fold is the user choosing Comment, so the first textarea takes the caret: the focused note's editor when a note was opened, otherwise the new-comment composer.
5. Opening a note from its marker or the notes list sets `focusId`, which opens the fold. This is an explicit action, not the default. Collapsing again stays collapsed while the same note remains focused.
6. The state is not persisted. Remembering "open" would restore the height and the focus cost on the next element, which is the behaviour this change removes.
7. `src/fork/CommentFold.jsx` owns the disclosure; `src/Notes.jsx` changes only the section wrapper and passes the count and focus. `src/fork/inputs.css` and the vendored files are untouched.

## Alternatives

- Persist the open state in localStorage, as the other sections do. Once opened, every element would start open again; the focus path and the height cost return.
- Use a native `<details>`. It cannot integrate the marker-opened note or focus the first field without extra DOM work, and it would not match the section fold.
- Keep the threads visible and fold only the composer. The section still takes height whenever a note exists, and the user gains no more room for the values.
- Keep the autofocus and add a skip link. The panel would still give 199 px to an empty composer, and the Shift shortcut trap would remain.
- Add a keyboard shortcut to jump to Comment. This is possible later; the fold is the prerequisite, not an alternative.

## Consequences

- "Pick, type, Enter" becomes "pick, open Comment, type, Enter". That extra action is the product decision.
- Selection no longer focuses the composer: Shift shortcuts work immediately and Tab reaches the values.
- At 1440 × 900 the panel is 150 px shorter when folded: 713 → 563 px. The pinned section is 199 → 49 px. The same heights hold at 1024 × 768.
- With a note, the panel footer appears and the folded panel is 620 px; the count is the signal that a note sits behind the heading. Opening returns the 713 px panel.
- The input audit's comment tests open the fold first; `test/ui/comment-fold.spec.js` covers the folded default, the caret, the reload and the marker path.
- `Scootch.jsx` still resets `focusNote` on a pick, so a folded section cannot be reopened by a stale focus id.
