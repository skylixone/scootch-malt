# 0003: Side panels fold into their heading

Date: 2026-12-09
Status: Accepted

## Context

The bottom-bar layout is its own minimized state: the bar stays and the panel is absent. The side-panel layout and the Layers overlay have no equivalent. Their bodies cover the page even when the user only needs the tools, the tabs or the tree's selection.

The requested behaviour comes from the issue:

- A double-click on a panel's heading toggles it.
- A visible button with `aria-expanded` and `aria-controls` toggles it too.
- The body stays mounted, so a comment being typed, the open tab and the tree's expansion survive.
- The docked inspector releases the page's width while folded, and takes it back when unfolded.

## Decision

1. One hook, `src/fork/useCollapsedPanel.js`, owns the state. It wraps `usePersisted`, so the two keys are `scootch-layers-collapsed` and `scootch-panel-collapsed`.
2. The hook also owns the keyboard handoff. When the panel changes from expanded to folded and focus is inside the body, the focus moves to the fold button. The body stays in the DOM but is hidden.
3. The body is hidden with `hidden`, not unmounted. The inspector's body sits in a `.sc-panel-body` wrapper with `display: contents`: while visible it adds no box, so the panel's flex layout is unchanged; `hidden` then removes the whole body from the layout.
4. The dock is released while folded, not turned off. `isDocked` becomes false, `shiftDock` becomes 0, `shiftMedia(0)` runs, `DockHandle` is not rendered and the page margin returns to 0. `docked` stays true, so unfolding returns to the dock at its saved width.
5. A folded panel is a floating bar at the top right. A folded floating panel keeps its top and left; a folded docked panel uses the CSS top-right spot, because its old floating position is not the dock.
6. The bar layout and `ScootchEmbed` pass `enabled = false`. The saved state is not applied there, and the fold button is not rendered. The saved value is kept for the next time the side-panel layout is used.
7. A double-click only counts on the heading. Buttons, inputs, tabs and other controls keep their own double-click, and the draggable inspector bar marks a pointer that moved past the existing `DRAG_THRESHOLD` so the click after a drag does not fold the panel.

## Alternatives

- Unmount the body. Simple, but it loses the comment draft, the open tab and the tree's expansion, which the issue explicitly requires to keep.
- A CSS-only fold with `display: none`. The state would still be lost on navigation and focus could stay on a hidden control.
- Animate the fold. Out of scope for the issue, and it would add height transitions to a panel whose height depends on the page.
- A global shortcut. The issue rules it out, and the existing Shift shortcuts belong to tools, not to panel geometry.
- Turn the dock off on fold. That would forget the user's dock choice and return a folded panel to the page's edge on unfold. Releasing the dock keeps both.

## Consequences

- The inspector has one more integration point in `src/Scootch.jsx`: the hook state, the bar props, `data-collapsed` on the panel, and the `isDocked` condition.
- The bar layout's DOM has one extra `display: contents` wrapper. It adds no box, so its layout and the existing screenshot checks are unchanged.
- The folded docked panel is wider than its dock only if the dock was resized: the folded bar is the floating width, 344 px. Unfolding returns the stored dock width.
- The Layers header no longer selects its title text on a double-click.
