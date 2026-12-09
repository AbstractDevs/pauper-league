# League application planning

## Confirmed scope

The application will provide league match history, educational and informational
content, and analysis of the Pauper format and the decks played in the league.
Technical quality, visual polish, and a foundation other contributors can work
with are product goals.

For the first release, events continue to run on the existing external tournament
site. The league application will import and review manually downloaded event
results and decklists for publication into league history. Replacing tournament
pairings and result reporting is future work.

Bringing tournament operations into the league application later is a likely
direction, but is not a first-release requirement. Architecture planning should
allow league concepts to exist independently of the external export format;
details of that boundary remain to be designed.

## Mobile usability

Expect many users to access the league on phones. Mobile usability is a core
requirement for every user-facing design and feature, including future organizer
workflows. Design the narrow-screen journey alongside desktop from the outset.

- Keep primary information and actions easy to find on small screens. Adapt
  layout and information density while retaining the ability to complete the
  same tasks on mobile.
- Make controls comfortable to use with touch and spacing that avoids accidental
  taps. Provide visible labels and focus states; make interactions available
  without hover and usable with a keyboard.
- Keep text readable without zooming and prevent page-level horizontal overflow.
  Where wide tables need horizontal scrolling, contain it within a clearly
  usable, keyboard-accessible region and preserve access to every column.
- Account for mobile loading costs when adding images, media, or dependencies.
- Include mobile behavior in acceptance criteria for user-facing work. Before
  marking it complete, visually inspect affected screens and exercise the
  changed journey at a narrow phone width (320–390 CSS pixels) and on desktop,
  in both light and dark modes. Check navigation, controls, long content, and
  applicable loading, empty, and error states. Record what was checked and any
  remaining limitations; browser emulation should be identified as such.
- Cover new or changed critical journeys with mobile browser tests. Automated
  checks complement visual and interaction review.

## Learning and exploration

The league emphasizes learning and exploration. The season leaderboard is one
part of the site, not its sole focus. Information architecture and visual design
should give meaningful weight to educational content and exploratory statistics.

Desired statistical views include player performance by deck archetype and
comparisons of the variety of cards players bring across their decks. These are
examples of the intended experience; metric definitions, sample-size handling,
and ranking rules remain to be decided. Statistics should support discovery and
fun as well as competitive comparison.

Each deck archetype should have a detail page with statistics, including the
different players who have played that archetype. Include everyone who has
played it. Detailed metrics, rankings, and filters are deferred until the page
is designed.

## Homepage and navigation

The homepage presents a broader view of league activity and discoveries:
recent events, featured decks, interesting statistics, and educational content
as it becomes available. The current season and leaderboard should be easy to
reach without dominating the homepage.

Provide a dedicated `/leaderboards` route that people can bookmark directly.
Detailed page composition and remaining routes are still to be designed.

## Educational content

Support both standalone educational content and resources associated with deck
archetypes. Content may include articles, videos, decklists, and sideboard
guides; the mix is still taking shape and little content exists yet.

Archetype pages can accumulate educational resources over time. Launch should
not require a completed guide for every archetype.

Organizers author, edit, and publish content through the website. Start with a
simple editor supporting text, links, and embedded media. Editing repository
files is not the required publishing workflow. Media providers, any upload or
hosting capabilities, and resource organization remain to be decided.

## Season leaderboard

Proceed with the prototype's best-five-events scoring: three points per match
win, one per draw, with match win percentage and then game win percentage across
those same five events as ranking tiebreakers. These rules remain provisional
while the league explores
its scoring approach; they are not confirmed historical official rules.

The season leaderboard and other statistical views serve different purposes.
All-event exploration should remain available independently of which events
count toward the leaderboard. The agreed provisional rules are:

- Select up to five completed events by points, then match win percentage, then
  game win percentage, then recency; use the higher stable event ID for otherwise
  identical selections. Include every participant, including zero-point players.
- Calculate percentages from combined records. For matches, divide wins plus
  half the draws by the sum of match wins, losses, and draws. For games, divide
  wins by wins plus losses. A zero denominator displays “—” and ranks as zero.
- Include awarded bye wins and game scores. Players equal on selected-event
  points and both percentages share competition ranks (1, 2, 2, 4).
- Only points and rank use selected events. Display full-season trophies,
  attendance, match/game records, and match/game win percentages. Trophies mean exactly 3–0, including byes.
- Default `/leaderboards` to ascending rank with player search and sortable
  columns. Sorting changes display order without changing season ranks. Its eight columns are
  rank, player, points, events, match record, match win percentage, game record,
  and game win percentage. Show trophies as a solid icon
  beside player names, with a ×N multiplier for multiple trophies. Hide columns from right to left
  as available width shrinks, always showing rank, player, and points. All
  statistics remain available on the player page.
- Player pages show rank and counted points, records and percentages, Matchups,
  and event results identifying which events count. Matchups follows the profile's
  season or Lifetime view and includes every reported match against another
  player, including those outside the best five. Awarded byes are excluded from
  Matchups.

## Leaderboard views

Provide single-select view chips for Lifetime, Current season, and individual
historical seasons. Lifetime counts every completed event once, with no best-five
cap; rank uses total points, then match and game win percentages across those
events. Individual seasons retain best-five scoring. Sorting defaults to rank
and search resets when switching views.

Season 2 is currently a virtual upcoming season with no events or participants.
The Current season chip opens it and explains that the season has not yet begun.
Do not infer a start date or populate it with historical participants. Its chip
is labeled “Current Season”; the view heading identifies Season 2.

Selections are bookmarkable through the `view` query parameter (`lifetime`,
`current`, or a season ID). Existing unqualified URLs continue to show Season 1.
Legacy `/season-0` and `view=season-0` links still open completed Season 1.
The canonical history route is `/season-1`; `view=season-1` now selects completed
history, while `current` and `view=season-2` select upcoming Season 2.
Player links and their return navigation retain the selected scope so points,
ranks, and counted-event markers agree with the originating leaderboard.

## Initial design phase and historical data

Include all available Season 1 results and captured decklists, with missing
decklists identified explicitly. Start designing the site using static data
from the existing prototype.

Database migration is deferred for later discussion. The initial design phase
does not require working database-backed imports, accounts, or content editing;
those remain intended application capabilities rather than prerequisites for
exploring the site's design. Static data is the starting point, not a decision
about the final persistence architecture.

## Community scope

The application serves one shared league community and user base. Hosting
independent communities as separate leagues is outside the planned scope.
Different competitions within this community would be represented by seasons.
Overlapping seasons are a future possibility; their rules and interface will be
explored when needed. Seasons should not be assumed to be mutually exclusive
in time.

## Content access

Published league history, decklists, statistics, and educational content are
publicly readable without signing in. Management and contributions require
sign-in. Draft imports and unpublished content remain private to authorized
users.

For the first release, only organizers have login accounts. Organizers manage
results and publish content; players browse without registering. Player profiles
are created from imported results, and player identity is separate from a login
account. Players claiming their profiles is a future possibility, not a launch
requirement. Detailed organizer permissions remain to be decided.

## Current workflow

- The league is organized into seasons; Season 1 has concluded.
- Events currently consist of three Swiss rounds.
- Players choose their own decks.
- Event times are coordinated in a group chat server and then put on a calendar.
- The organizer manually downloads tournament JSON and submitted decklists;
  access to the tournament site's API is not currently available.

## Future possibilities

- Tournament operations within the league application.
- Calendar functionality for scheduled events.

## Technical preferences

Use React with TypeScript, React Router Framework Mode with Vite, and Effect.
Use Effect Schema for runtime validation and inferred data types, replacing the
initial Zod preference. Keep one schema system unless a specific integration
requires otherwise. Introduce Effect through data loading, validation, and
explicit service failures; keep statistical calculations as ordinary pure
TypeScript functions and pass ordinary typed data to React through route loaders.

Use Oxlint for linting and Husky for commit hooks. Use the latest stable
Tailwind release compatible with the selected stack, pinning resolved versions
when dependencies are installed.

Use shadcn/ui as the component foundation, customizing its owned component code
to the league's warm editorial visual direction.

Use Prettier for formatting, Vitest for domain and service tests, and Playwright
for key browser journeys. Use Husky with lint-staged for quick staged-file
checks. GitHub Actions runs full formatting, lint, TypeScript, test, and
production-build checks; CI is the authoritative validation gate.

Host the initial static frontend on GitHub Pages. A user-owned custom domain
will be `pauper.abstract-games.org` under `abstract-games.org`; domain and DNS
configuration are deferred. Backend
hosting, persistence, and authentication will be explored separately.

Use React Router's static pre-rendering for public routes, including routes
derived from the Season 1 data. Direct navigation and refresh must work for
`/leaderboards` and detail pages on static hosting. Configure the deployment
base path so the initial repository-path deployment and a later custom domain
do not require hard-coded navigation changes. New static content requires a
rebuild and deployment until a backend is introduced.

GitHub Pages cannot provide the future authenticated editing and import
services by itself. Only public data belongs in the deployed static artifacts;
draft content and secrets must not be included.

## Reference

The Season 1 prototype is in `/Users/josh/Projects/pauper-unwrapped`.
Its behavior is evidence to review, not automatically a specification for the
new application.

## Archetype details

Archetype pages initially cover completed Season 1 at `/archetypes/:archetypeId`.
Use permanent readable IDs with an explicit mapping to the 27 recorded labels;
preserve source labels and keep every archetype separate unless a merge is
explicitly agreed. Display-label changes must not regenerate public IDs.
Link season archetype cards and player event rows to these pages.

Start with a compact heading, entry/pilot/captured-list counts, every pilot
linked to their Season 1 profile, and newest-first event entries. Build coverage
from registrations, including those missing a deck snapshot. Expand each captured
list inline into main deck and sideboard quantities; explain that capture dates
are unknown and contents may differ from the deck played. Explicitly mark missing
lists. Defer aggregate performance metrics, rankings, filters, and educational
resource sections until their definitions or content exist.

Validate direct static links and refresh for every archetype, all pilots including
missing-list entries, keyboard deck expansion, and navigation on phones and desktop
in both themes. Deck columns stack on phones without page-level overflow.

Validation for the initial implementation: all 27 archetype URLs returned static
HTML; direct refresh, unknown-path 404, pilot navigation, keyboard disclosure,
and missing-only participation passed desktop and mobile Chromium tests. Visual
review used Chromium emulation at 320, 390, 768, and 1280 CSS pixels across light
and dark themes, including expanded decks, long event/card text, and missing
lists. No page-level overflow was observed. Physical-device testing remains
outside this validation; no asynchronous loading state was added to these
pre-rendered pages.

Archetype artwork is configured independently of historical registrations. All
27 records start without a selected card. Card selection, face, and crop
adjustments are optional; an exact selected printing uses centered crops by
default. Saved local images and metadata support offline builds. Organizer editing
is future work. Requirements are tracked in GitHub issue #19.

Artwork validation used temporary local fixtures for selected cards, default and
custom crop positions, and failed-image fallback. Chromium emulation exercised
320, 390, and 1280 CSS pixel widths in both themes, with visual review of detail
headers and player thumbnails. The configuration now selects artwork for 26 of 27 archetypes. Live Scryfall
downloads succeeded; empty-selection and cached-selection sync paths also have
offline tests.

Archetype tile color bars provisionally use the earliest available captured deck
for each archetype, ordered by event date, event ID, then registration ID.
Missing lists are skipped. As in MTG-Decks, count main-deck colored mana symbols
weighted by card quantity, split hybrid symbols equally between their colors,
and exclude generic/colorless symbols and sideboards. With no colored symbols,
show C; with no captured list, show unknown. Multiple-face cards follow the
reference's top-level mana cost, falling back to the front face. Issue #20 tracks
replacement of this representative-deck rule and the broader metric design.

Tile validation: visually inspected the running season page in light and dark
modes at 320, 390, 768, and 1280 CSS pixels using Chromium emulation. Checked
edge-to-edge artwork, readable mana labels, wrapping titles, keyboard navigation,
missing decklists, and failed-image fallback. Desktop/mobile browser tests cover
these journeys; card metadata is saved locally and the production build succeeds
offline. No physical-device testing was performed.

The archetype grid offers Large and Small display sizes, following MTG-Decks.
Large is the default; Small fits more tiles across wider screens while retaining
a readable single column on narrow phones. The preference persists across
navigation and reloads when browser storage is available. Sizing affects display
only, preserving the same archetypes, metadata, and navigation in either mode.

Archetype tiles retain equal grid dimensions when artwork is absent or fails,
using a neutral labeled placeholder with the same image ratio. Hovering a tile
subtly zooms its artwork within that region, without moving its text or changing
its dimensions. Reduced-motion preferences disable the zoom.

Art credits remain on archetype detail pages and are omitted from season grid
tiles. Final tile-polish validation covered both sizes at 320, 390, 768, and 1280
CSS pixels in light and dark themes using Chromium emulation. Browser tests
verify saved sizing, blocked storage, keyboard activation, equal tile heights,
missing-art placeholders, clipped hover zoom, reduced motion, and credit placement.
No physical-device testing was performed.
