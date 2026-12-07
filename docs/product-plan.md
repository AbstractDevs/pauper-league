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
- Calculate percentages from combined records as wins divided by wins plus
  losses, excluding draws. No decisive results displays “—” and ranks as zero.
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
- Minimal player pages show season rank and counted points, full-season records
  and percentages, and event results identifying which events count. Deeper
  analysis and further player-page design remain future work.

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
