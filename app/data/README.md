# Season 1 public history

`history-1.json` contains the complete normalized history of the seven completed
Season 1 exports in `pauper-unwrapped/data/tournaments/`: 17 players, 54
registrations, 21 rounds, 75 played matches, 12 awarded byes, and 52 captured deck
snapshots. December's two missing lists (Dan C and Nick A) remain explicit.

`season-1.json` is a derived summary consumed by the existing pages and scoring
functions. Full history and deck text are not loaded into those pages. Both
artifacts are generated together; edit source data and regenerate rather than
editing the summaries. The original checkout is
`/Users/josh/Projects/pauper-unwrapped`.

Rebuild from the original files:

```sh
make import-history PROTOTYPE_ROOT=/path/to/pauper-unwrapped
```

For an isolated comparison, pass an output directory:

```sh
npm run import:history -- /path/to/pauper-unwrapped /tmp/season-history
```

The import requires the event and deck source files pinned in `provenance.json`.
Every recorded event and captured deck has a relative path and SHA-256 hash;
changed or missing pinned files fail before output is replaced. The manifest's
`capturedOn` is the original fixture derivation date, not a deck capture date.
New events or deliberately corrected source files require an explicit manifest
update. The legacy `import-leaderboard-results` command only recalculates summary
records and is superseded by the full history command.

## Mapping and historical uncertainty

- Player identity uses persistent `competitorId`; event-local `playerId` becomes
  the registration ID. Match participants reference persistent player IDs.
  Provider-specific source field names stay inside the importer. IDs are strings
  in the league model; registration, round, and match IDs are scoped to their event.
- Registrations retain the recorded player name, archetype, and dropped status.
  The player directory uses the latest imported name in manifest order; earlier
  names remain on registrations.
- Events retain their original titles and explicit dates. July's title says
  July 15 while its source date is July 19; no historical title is silently
  corrected. Round timer timestamps are not used as historical dates.
- Every round and reported match retains its identity and game scores. Match
  draws are derived from tied game wins; `draws` on a match counts drawn games.
  Byes retain their awarded scores and a null opponent, and are excluded from
  played-match totals. Either source-side bye is normalized to the first side.
- Captured deck URLs are matched to the dated files in each event's `decks/`
  directory. Snapshots retain raw text, file provenance, main deck and sideboard
  quantities. Repeated card rows are summed independently within each board.
- Exact deck capture dates are unknown (`capturedOn: null`). Every snapshot has
  `eventTimeAccuracy: "unverified"`: source documentation says linked lists may
  have changed after the event. It also notes two unidentified manual
  transcriptions and an organizer-supplied Jens H November list. We cannot
  assign a precise capture method to every file.
- Missing files remain `{ status: "missing", url }`; a missing URL is null.
  Missing decklists never remove a registration or affect attendance/results.

## Validation policy

The importer validates source shapes and nonnegative integer scores, calendar
dates, unique event/registration/player/round/match identities, consecutive round
numbers, known match participants, bye structure, and at most one appearance
per player per round. Non-dropped players must appear in each round; dropped
players may be absent. Completed exports with unreported matches fail rather
than silently losing part of the historical record.

Reported results must reconcile with each source standing's W/L/D record and
three-points-per-win/one-per-draw total. Source standings percentages and ranks
are not substituted for the application's provisional scoring. Original event
files remain the audit source for provider-specific standings and timer fields.

Deck parsing accepts positive integer quantities, Unicode card names, blank
lines, and an optional `SIDEBOARD:` section. Malformed rows, duplicate section
headers, empty main decks, unmatched deck files, and unsafe quantities fail with
file/line context. Event errors include their source file and relevant identity.

Deck legality and exact board sizes are not import requirements. Nate M's August
Golgari Food snapshot is 60/14 and Greg S's October snapshot is 61/15; both are
preserved. Importing these captures makes no claim about event-time legality.

Tests cover full-history/summary reconciliation, missing decks, repeated card
rows, malformed inputs, persistent identity joins, byes, match draws and drawn
games. Re-running the CLI against unchanged sources produces identical files.

The three images in `public/cards/` were copied from the prototype's Scryfall
cache: Malevolent Rumble, Nihil Spellbomb, and Breath Weapon. No image requests
are made by the site at runtime.
