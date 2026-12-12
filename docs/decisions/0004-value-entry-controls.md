# 0004: Value-entry state layer in the fork

Date: 2026-12-09
Status: accepted; the comment composer's visible label, hint and outer boundary are superseded by [0007](0007-plain-comment-composer.md).
Issue: the input audit (docs/audits/2026-12-09-inputs.md)

## Context

The value-entry controls are the vendored `TokenField`, `Spacing` (box model), `Comments` (composer) and `NumberField` components. The audit found that they cannot express the value model:

- Provenance (unset, computed, inherited, token, raw, locked) is carried by one `tone` colour; unset, computed and locked share the same grey.
- Numeric inputs are plain text boxes: no spinbutton role, range properties or value text.
- Invalid input is parsed and discarded, ranges are clamped, and no error is shown.
- Escape commits the draft (through blur) and the global handler then closes the panel.
- The comment composer has only a placeholder; it has no label, hint, boundary or save button.
- The box-model tab handler skips the token buttons, so their menus cannot be reached by keyboard.
- Focus is drawn on wrappers (or not at all); the comment field and spacing inputs have no visible focus.
- The token popup has partial ARIA and no trigger/listbox relationship.

`src/system/*` and `src/scootch.css` are vendored. They are replaced on every upstream release and must not be edited.

## Decision

Copy the four components into `src/fork` and import the copies from the integration points:

- `src/fork/TokenField.jsx` (from `src/system/TokenField.tsx`): provenance, spinbutton semantics, validation, 24 px targets, combobox/listbox popup, Escape cancel, select-all.
- `src/fork/Spacing.jsx` (from the `BoxModel`/`SpaceValue` part of `src/system/Spacing.tsx`): same state layer, natural Tab order, no custom Tab handler.
- `src/fork/Comments.jsx` (from `src/system/Comments.tsx`): visible label, hint, boundary, Save button, status, Escape leaves the composer.
- `src/fork/NumberField.jsx` (from `src/system/NumberField.tsx`): ARIA range properties on the Base UI input.
- `src/fork/FieldError.jsx`: an inline error placed next to the field and clamped to the window, so a dense row does not move.
- `src/fork/icons.jsx`: Lock and Warning icons.
- `src/fork/inputs.css`: the state palette, surfaces, focus, targets, forced-colours rules and the composer styles. The build joins it after upstream CSS.

`src/Scootch.jsx` keeps only integration edits: it imports the copies, passes `changes` into the sections for the changed state, and exposes the panel theme on the root for the portal menus. `src/Notes.jsx` imports the comment copy.

The demo switch is temporary:

- `demo/main.jsx` renders a fixed bottom-left button, default "Inputs: after"; `?inputs=before` starts on the before side.
- It sets `document.documentElement.dataset.inputs`.
- `demo/inputs-before.css` is a snapshot of the 9b8026e computed values, scoped under `html[data-inputs='before']`.
- The switch is not in the package and is removed after review.

## Why not CSS only

CSS can fix colours, boundaries and focus. It cannot add role, value, minimum, maximum, value text, error association, Escape cancellation, select-all, a combobox/listbox relationship or a Save button. Copying is the only route that keeps the vendored boundary.

## Consequences

- Upstream syncs must re-check these four copies against the vendored files. The copies are small and the differences are documented by the audit and tests.
- The demo has a fork-CSS ordering problem: `useStyles` injects the upstream stylesheet at runtime, after a normal CSS import. The demo imports `inputs.css?inline` and appends it to the injected stylesheet. The package build already joins the files in the right order.
- The `data-tone` attribute is kept for compatibility with the rest of the panel; `data-provenance` is the new state channel.
- "Disabled" is reserved for actions (the empty Save button). A type-style lock is `data-provenance="locked"`, `aria-readonly="true"`, and remains focusable.
- The comment autofocus on selection is unchanged in this PR. It is a product question in the PR: should selection keep the composer focused, or land on the panel heading? The audit recommends the latter.

## Alternatives considered

1. Edit `src/system/*` — forbidden, and a sync would lose the changes.
2. Patch DOM attributes with effects in the integration file — brittle, invisible to the component contract, and hard to test.
3. Use CSS-only and document the ARIA gaps — leaves the core state model and keyboard path broken.
