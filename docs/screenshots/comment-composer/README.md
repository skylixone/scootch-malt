# Plain comment composer screenshots

Before and after the simplification in [0007](../../decisions/0007-plain-comment-composer.md). `before/` is `main` at 3f6cedc; `after/` is this branch. All captures use the bar layout, with the Comment section open.

## Composer

| Light 1440 | Before | After |
| --- | --- | --- |
| Comment section | [before](before/composer-light-1440.png) | [after](after/composer-light-1440.png) |

## Full panel

| Viewport | Before | After |
| --- | --- | --- |
| Light 1440 × 900 | [before](before/light-1440.png) | [after](after/light-1440.png) |
| Light 1024 × 768 | [before](before/light-1024.png) | [after](after/light-1024.png) |
| Dark 1440 × 900 | [before](before/dark-1440.png) | [after](after/dark-1440.png) |
| Dark 1024 × 768 | [before](before/dark-1024.png) | [after](after/dark-1024.png) |

## Measurements

| Value | Before | After |
| --- | --- | --- |
| Composer height | 142 px | 82 px |
| Open panel height | 713 px | 653 px |
| Composer padding | 8 px | 0 px |
| Composer border | 1 px | 0 px |
| Composer fill | grey-5 | transparent |
| Textarea border | 1 px | 1 px |
| Visible label and hint | present | absent |
| Accessible name | `aria-label` from the visible label | `aria-label="New comment"` |

The textarea boundary is 3.9:1 against the panel; the focus ring stays 2 px at 2 px offset. The Save note action and its 24 px target are unchanged.
