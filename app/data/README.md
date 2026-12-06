# Season 0 public fixture

`season-0.json` was derived on December 6, 2026 from the seven completed dated
exports in `pauper-unwrapped/data/tournaments/`. `provenance.json` records their
relative paths and SHA-256 hashes. The original local checkout was
`/Users/josh/Projects/pauper-unwrapped`.

Mapping:

- Event IDs and names come from the source event objects.
- Stable player identity uses `competitorId`, not the event-specific `playerId`.
- Each standings row is one entry, retaining its source archetype label.
- Played matches count reported, non-bye matches in the round views.
- Byes are reported separately and excluded from played-match totals.
- `hasDecklist` reflects a captured file matching the entry's deck URL ID in its
  event's `decks/` directory. It does not assert that the list is an exact
  event-time snapshot.

Reconciliation: 7 events, 54 entries, 75 played matches, 52 captured lists.
December's two entries without captured lists remain included in attendance
and archetype totals. Names are the same public display names used in the
prototype. No private account data is included.

The fixture now also contains each entry’s match and game records for the
provisional leaderboard. Reproduce this enrichment with:

```sh
make import-leaderboard-results PROTOTYPE_ROOT=/path/to/pauper-unwrapped
```

The extraction checks the source hashes above, validates completed exports,
joins event-local player IDs to persistent competitor IDs, and reconciles
standings against reported matches. Awarded bye scores are included; unreported
matches are excluded. Match draws and drawn games are preserved separately.
Points, selected events, percentages, trophies, and ranks are calculated by the
application, not copied from historical standings.

This is still a limited design fixture, not a complete migration. Issue #3 owns
the full import, individual match history, deck contents, and deeper validation.
The extraction enriches existing entries; it does not import new events.

The three images in `public/cards/` were copied from the prototype's Scryfall
cache using `data/scryfall-cards.json`: Malevolent Rumble, Nihil Spellbomb, and
Breath Weapon. No image requests are made by the site at runtime.
