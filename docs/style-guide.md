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

Place Matchups between the profile statistics and Event results. Put the score
explanation in a footnote directly below the table. Keep one column per ranked
player and always highlight the profile player's column. Stack game-score
tiles with the latest meeting at the top. Give wins, losses, and
draws distinct colors in both themes, with stronger colors for 2–0 and 0–2.
Scale the Overall match-record colors consistently across profiles. Keep scores
readable without color and open meeting details on selection. Preserve all
columns in a focusable horizontal scroll region with the row labels pinned.

## Event results

Use the event name as a compact page heading directly above the standings table.

Default to ascending Event placement and preserve the published placement when
sorting. Use the leaderboard's sortable header buttons and active direction
indicators. Keep all columns available at every width. On narrow screens, keep
artwork, placement, player, and deck at the start of the table, wrap long names,
and provide a scroll hint above the focusable table region. Pin the player column
while scrolling so results stay associated with each player.

Use the same square archetype crop as player history in the standings and
round matchups. Show a simple deck icon when artwork is unavailable and keep
the archetype name visible in either case.

Put the artwork before the placement in each standings row, flush with the
row edges and with square corners. Link the artwork to the archetype page.
Link the deck name to the captured decklist when available and to the archetype
page when the list is missing.

Start with Round 1 just below the standings table and show each round expanded
in order. Use one column of matches on narrow screens and two when the round has
room. Give each match in the two-column grid a quiet, square-cornered border.
In wide matches, place the artwork at both outer edges. In narrow matches, stack the
players with artwork on the left and game wins on the right. Use square-cornered
artwork the height of a player row, flush with the box edge and spaced away from
the name. Separate the linked player name and archetype with a vertical bar.
Put draw details below a divider so the artwork uses the same size for every result.
For an awarded bye, put “Bye” in the opponent position and a dash in the score
position.

## Archetype details

Use a compact heading and the shared statistic blocks for entry, pilot, and
captured-decklist counts. Season archetype tiles are full-card links with hover/focus feedback. List all
pilots as wrapping links, then dated event entries with links to their captured
decklists. Keep missing-list and capture-uncertainty notes visible.

Archetype artwork is optional. Detail pages and player rows omit unavailable
images; grid tiles reserve their artwork region with a neutral labeled placeholder. Use one selected printing for wide
header/tile strips and square player-history thumbnails; center each crop unless
its configuration overrides the position. Keep headings outside the image and
show artist/copyright credits on archetype detail pages and player rows. Reserve image proportions, lazy-load
art, and remove failed images without hiding names or navigation.

## Captured decklists

Identify the player, event, and archetype above the captured deck. Group the main
deck by card type and show section counts, quantities, and mana costs. Set the
main deck and sideboard side by side where space permits and stack them on phones.
Use a sticky card preview alongside the list on wide hover-capable screens.
Hover and keyboard focus update that preview. Activating a card opens a
dismissible dialog that also works by touch, with a link to Scryfall and a readable
fallback for missing images.

## Archetype tiles

Follow the MTG-Decks tile composition: generous edge-to-edge landscape artwork,
a segmented mana-color bar directly beneath it, and a solid neutral surface for
the title. Use square corners and compact vertical padding in the title area,
with a small gap before the entry/pilot counts in both sizes. Keep titles
prominent without underlines.
Keep artwork credits on the linked archetype page, not in the season grid. Do not show a format label. Tiles without
artwork retain a labeled placeholder of the same proportions; missing decklists
show an explicit unknown-color message rather than a colorless bar. Artwork failure preserves the title,
color information, and link.

Use W/U/B/R/G letters and an accessible summary so color alone is not required.
Separate segments with angled dividers, keeping small segments wide enough for
readable labels. Ratios are proportional except for this minimum label width.
Use one column on phones, two at intermediate widths, and three on wide screens.
Keep the calculation explanation visible above the grid.

Offer labeled Large/Small tile buttons beside the archetype heading, with grid
icons, visible selected states, keyboard focus, and comfortable touch targets.
Large remains the default layout. Small uses more columns where space permits,
with reduced title sizes, spacing, and mana-bar height; keep artwork, counts,
and all color letters available. On narrow phones retain a readable
single column. Remember the choice in browser storage and apply it before paint;
the control still works for the current session when storage is unavailable.

Keep tiles aligned within each row, including tiles with no selected artwork
or a failed image. Small tiles use content-sized rows so a wrapping title in
another row does not add empty space beneath every label. Large tiles retain
their uniform grid height. Use the same reserved image ratio and color-bar height
for placeholders, with titles and navigation always available. Apply a subtle
image-only zoom on hover and keyboard focus for hover-capable devices, clipped
inside the artwork region. Disable the zoom when reduced motion is requested.
