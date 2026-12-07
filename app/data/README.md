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
- Registrations retain the recorded player name, archetype, dropped status, and
  published placement from the export's `rank` field.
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

## Archetype configuration and artwork

Edit `archetypes.json` to configure the 27 archetypes. These records are curated,
not generated by the history importer. Keep `id` unchanged to preserve public
URLs; `name` is the editable display name, and `sourceLabels` matches original
registration labels exactly. Labels must belong to only one archetype.

Every record starts with `featuredCard: null`. Omitting the field also works.
No card means a complete text layout. Grid tiles retain a labeled artwork
placeholder to preserve their size; detail pages and player rows omit artwork. To select
artwork, replace null with an object containing `printingId`: the exact Scryfall
card UUID, available in the card's API data. An Oracle ID identifies the card
across printings and is not suitable for choosing artwork.

Optional fields within `featuredCard`:

- `face`: `front` (default) or `back`.
- `crops.wide`: optional `x` and `y` percentages for headers and tiles.
- `crops.square`: optional `x` and `y` percentages for small thumbnails.

Each missing coordinate defaults to 50 (centered). Coordinates range from 0 to
100; for example `"crops": { "wide": { "y": 30 } }` shifts the wide crop upward
without changing the default square crop. No crop settings are required.

After selecting or changing a printing, run `npm run sync:archetype-artwork`.
This explicitly contacts Scryfall, saves the artwork under
`public/cards/archetypes/`, and records card/artist/source metadata in
`archetype-artwork.json`. Commit the configuration, generated manifest, and saved
images together. Reused selections are cached; ordinary builds and page views
make no card API requests. A missing manifest entry or failed image uses the same fallback. A failed sync reports the printing and preserves the prior manifest;
it never substitutes another edition. To refresh cached metadata or an image,
remove its generated manifest entry and sync again.

Changing crops only requires rebuilding. Remove the card by setting
`featuredCard` back to null, then sync and rebuild. Unreferenced image files may
remain on disk but are never selected by the UI. The future organizer editor can
save these same choices; database-backed editing is not implemented yet.

## Archetype color profiles

`card-mana.json` stores Scryfall IDs and mana costs for the main-deck card names
in each archetype's first captured decklist. Refresh it with
`npm run sync:archetype-colors` after adding history or changing archetype source
label mappings. The command fetches exact names in batches, handles front-face
names such as Adventure creatures, and validates full coverage before replacing
the saved metadata. Commit the resulting file; normal builds use it offline.

The first captured list is selected by ascending event date, event ID, and
registration ID. Sideboards are excluded. Color profiles use quantity-weighted
colored mana symbols, splitting hybrids between their colors, matching MTG-Decks.
Generic/colorless symbols do not affect colored ratios. No colored symbols yields
C; no captured list yields unknown. Missing card metadata fails the build with a
sync instruction instead of producing a misleading ratio. This provisional rule
is tracked by GitHub issue #20.

Run `npm run sync:card-previews` after importing deck history to refresh
`card-previews.json`. It stores display metadata from Scryfall for the cards in
captured lists. Preview images are loaded on interaction. The deck contents
and registration identity come from the history fixture.
