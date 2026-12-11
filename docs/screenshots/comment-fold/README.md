# Comment fold screenshots

These are the before and after captures for the folded Comment section. The decision is in [docs/decisions/0005-collapsed-comment.md](../../decisions/0005-collapsed-comment.md).

`before/` is the base branch at 21361d7, where the Comment section is always open. `after/` is this branch. All captures use the bar layout, light or dark, at 1440 × 900 and 1024 × 768.

## Default and open

| State | Before | After |
| --- | --- | --- |
| Light 1440, picked element, Comment folded | [before](before/light-1440-expanded.png) (the section is always open) | [after](after/light-1440-collapsed.png) |
| Light 1440, Comment open | [before](before/light-1440-expanded.png) | [after](after/light-1440-expanded.png) |
| Light 1024, picked element, Comment folded | [before](before/light-1024-expanded.png) (the section is always open) | [after](after/light-1024-collapsed.png) |
| Light 1024, Comment open | [before](before/light-1024-expanded.png) | [after](after/light-1024-expanded.png) |
| Dark 1440, picked element, Comment folded | [before](before/dark-1440-expanded.png) (the section is always open) | [after](after/dark-1440-collapsed.png) |
| Dark 1024, picked element, Comment folded | [before](before/dark-1024-expanded.png) (the section is always open) | [after](after/dark-1024-collapsed.png) |

## A note behind the fold

| State | File |
| --- | --- |
| Light 1440, one note saved, Comment folded, count in the heading | [after/light-1440-collapsed-note.png](after/light-1440-collapsed-note.png) |

## Measurements

The panel is 713 px tall when the comment is open and 563 px when it is folded at both widths. The pinned section is 199 px and 49 px. With one note and the footer, the folded panel is 620 px.

The collapsed heading is 24 px high, the same as the other folded sections; the section keeps its 12 px top and bottom padding. The opening action focuses the first textarea; the folded default leaves focus outside the composer.
