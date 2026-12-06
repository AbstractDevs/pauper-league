# Style guide

This is the evolving visual direction for Pauper League. Update it when an
agreed design choice changes. Keep exact colors, sizes, spacing, and breakpoints
in [app.css](../app/app.css); this guide describes their purpose and use.

## Direction

Use clean shapes, restrained neutral surfaces, thin separators, modest corner
rounding, and green accents. Let content and typography establish hierarchy.
Keep summaries compact and give each section a distinct purpose rather than
repeating the same statistics in several places.

The initial references are the [deck library](https://joshelliott.me/MTG-Decks/pauper/)
and [Sideboard Lab](https://joshelliott.me/MTG-Sideboards/). The current heading
choice below supersedes the earlier serif exploration.

## Typography

- Use DM Sans Bold for page, section, and card headings (`h1`–`h3`). Use semantic
  heading levels and the existing size hierarchy rather than making every
  heading hero-sized.
- Keep body copy and controls on the shared system sans-serif stack. Use small,
  uppercase, spaced labels for short section context and table headers.
- Emphasize statistics through size and placement with a moderate font weight.
  In clickable summary blocks, put the number on the left and a smaller label
  beside it, aligned on the text baseline. Leave space above for the link arrow.
- Font loading is configured in [root.tsx](../app/root.tsx). Request only the
  weights in use and retain fallback fonts and swap behavior so text remains
  readable while the font loads or if it is unavailable.

## Color and themes

Use the shared semantic tokens for both light and dark modes:

| Token                               | Purpose                                                  |
| ----------------------------------- | -------------------------------------------------------- |
| `--background`, `--foreground`      | Page canvas and primary text                             |
| `--surface`                         | Cards and controls that need separation from the canvas  |
| `--muted-foreground`                | Supporting text, dates, and metadata                     |
| `--border`                          | Quiet dividers and component boundaries                  |
| `--primary`, `--primary-foreground` | Green actions, selected cues, and text on filled actions |
| `--destructive`                     | Errors and destructive actions                           |

Use the paired foreground token on filled primary actions. Extend the shared
palette in both themes when a new semantic role is needed. Green should direct
attention to actions and selected states; keep ordinary content surfaces neutral.

## Layout and components

- Use the shared `shell` for page width and gutters, `section-block` for section
  spacing, and `section-heading` for heading groups.
- On wide screens, place the home introduction beside the season summary.
  Stack them on narrow screens. Summary typography responds to its container
  width so it also fits between phone and desktop sizes.
- Use existing [button](../app/components/ui/button.tsx) and
  [badge](../app/components/ui/badge.tsx) variants for actions and status.
- Use real links for navigation. Summary links have a full-block tap target,
  a visible label and arrow, and hover/focus feedback. Keep their destination
  consistent with the information they summarize.
- Present recent events as rows with dates, titles, and aligned metadata.
  Let long titles wrap; preserve the distinction between titles and counts.
- Use semantic tables for tabular data, with muted uppercase headers and thin
  row separators. Keep wide tables within the focusable `table-scroll` region.
- Reuse existing styles before adding a new variant. When a pattern becomes
  shared, give it one implementation and document its intended use here.

## Interaction and validation

Preserve visible keyboard focus, labeled controls, and touch-accessible actions.
Keep essential information available without hover. Follow the
[mobile usability requirements](product-plan.md#mobile-usability) for acceptance
criteria and validation, including both themes. Check intermediate widths as
well as phone and desktop: container sizing can expose issues between breakpoints.

## Leaderboards and player results

Start the leaderboard directly with a compact page heading, season context, and
player search above the table. Do not add a separate hero or introductory slogan.
Place compact, single-select view chips beneath the heading. Use a slim visible
pill with a larger touch target, a filled green selected state, and wrapping on
phones. Label the upcoming season and show a clear empty state without a table
or search control until it has results.

Order standings columns as rank, player, points, events, match record, match win
percentage, game record, and game win percentage.
Keep rank narrow at every screen width. Center numeric headers and values;
player names stay left-aligned in a consistent-width column beside rank.
Visible statistic columns share the remaining width equally.
Show a solid trophy icon beside the player’s name for full-season 3–0 finishes,
adding a ×N multiplier for multiple trophies. Include an accessible total and a
visible legend; omit icons for zero trophies. Points receive modest typographic
emphasis. Hide trailing columns from right to left as the table’s available
width shrinks; always retain rank, player, and points without horizontal
scrolling. Player names wrap when necessary. A visible hint directs readers to
player pages for every statistic. Search and column sorting preserve season ranks. Default to ascending rank;
use accessible header buttons with direction indicators and aria-sort.

Distinguish best-five points and rank from full-season statistics in visible
copy. Put the provisional scoring explanation in a keyboard-accessible details
element. Player pages use compact statistic blocks and event rows that stack on
phones; counted-event badges remain visible without hover.
