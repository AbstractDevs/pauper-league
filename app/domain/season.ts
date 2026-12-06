import { Schema } from "effect";

const Count = Schema.Number.check(
  Schema.isInt(),
  Schema.isGreaterThanOrEqualTo(0)
);
const NonEmpty = Schema.String.check(Schema.isMinLength(1));
export const ResultRecord = Schema.Struct({
  wins: Count,
  losses: Count,
  draws: Count,
});
export type ResultRecord = typeof ResultRecord.Type;
const Entry = Schema.Struct({
  playerId: NonEmpty,
  playerName: NonEmpty,
  archetype: NonEmpty,
  hasDecklist: Schema.Boolean,
  matchRecord: ResultRecord,
  gameRecord: ResultRecord,
});
const Event = Schema.Struct({
  id: NonEmpty,
  name: NonEmpty,
  date: Schema.String.check(Schema.isPattern(/^\d{4}-\d{2}-\d{2}$/)),
  rounds: Count,
  playedMatches: Count,
  byes: Count,
  entries: Schema.Array(Entry),
});
export const Season = Schema.Struct({
  id: NonEmpty,
  name: NonEmpty,
  events: Schema.Array(Event),
});
export type Season = typeof Season.Type;

/** Counts registrations, not unique decklists. Byes are not played matches. */
export function summarizeSeason(season: Season) {
  const entries = season.events.flatMap((event) => event.entries);
  const archetypes = new Map<
    string,
    { name: string; entries: number; players: Set<string> }
  >();
  for (const entry of entries) {
    const archetype = archetypes.get(entry.archetype) ?? {
      name: entry.archetype,
      entries: 0,
      players: new Set<string>(),
    };
    archetype.entries++;
    archetype.players.add(entry.playerId);
    archetypes.set(entry.archetype, archetype);
  }
  return {
    events: season.events.length,
    players: new Set(entries.map((entry) => entry.playerId)).size,
    entries: entries.length,
    capturedDecklists: entries.filter((entry) => entry.hasDecklist).length,
    playedMatches: season.events.reduce(
      (sum, event) => sum + event.playedMatches,
      0
    ),
    archetypes: [...archetypes.values()]
      .map((a) => ({
        name: a.name,
        entries: a.entries,
        pilots: a.players.size,
      }))
      .sort((a, b) => b.entries - a.entries || a.name.localeCompare(b.name)),
  };
}
