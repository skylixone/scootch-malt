# 0001: Layers panel as a read-only overlay

Date: 2026-12-07
Status: Accepted

## Context

Scootch 1.0.0 has panel tabs (List, Inspect, Draw) and views (Rulers, Dock). It has no DOM tree. Figma's Layers panel is the model: a left sidebar that mirrors the document, with nested rows, disclosure arrows, type icons and two-way selection.

Figma's behavior that matters:

- A click in the tree selects on the canvas.
- A canvas selection opens the tree to the layer and scrolls to it.
- A row hover draws an outline on the canvas.
- The tree stays current as the document changes.
- Layer names come from the object, not from the node type.

Source: https://help.figma.com/hc/en-us/articles/360040449873-Select-layers-and-objects

## Decision

Add a Layers panel to the fork with these rules:

1. It is a full-height overlay on the left edge, not a docked column. Scootch has no window chrome, and the request was an overlay.
2. The tree mirrors the page DOM from `body`. Scootch's own nodes are filtered out.
3. Rows show tag plus the first class or id, in mono. A leaf also shows its text in a smaller sans face.
4. The tree is read-only. It selects elements, but it does not edit the page.
5. Selection is two-way. A row click selects the element. A page selection opens the ancestors and scrolls the row into view.
6. A row hover outlines the element on the page.
7. The panel is 280 px wide, 24 px rows, 12 px indentation per level.
8. The open state is stored in localStorage. The tree also keeps its expansion when the panel is closed and reopened.

## Alternatives

- A tab in the right panel: it would compete with Inspect and hide the tree while editing values.
- A docked left column: it would need page margin and media-query shifting, and the request was an overlay.
- A flat outline list: it loses the parent-child structure that makes the panel useful.

## Consequences

- The overlay covers the page's left column while it is open. The user can toggle it.
- DOM nodes have no names, so tag and class are the names. Identical siblings look identical. The hover outline disambiguates them.
- Rename, reorder, visibility, lock, multi-select and search are out of scope. They either have no DOM equivalent or would mutate the app.
- The row hover uses `pointerover` and `pointerout`. React synthetic enter can miss after a same-root re-render.
- Three fork icons are needed: layers, frame, image, vector. They live in `src/fork/icons.jsx`, not in the vendored set.
