import { Schema } from "effect";
import type { ResultRecord } from "../../app/domain/season.ts";

const Count = Schema.Number.check(
  Schema.isInt(),
  Schema.isGreaterThanOrEqualTo(0)
);
const Source = Schema.Struct({
  id: Count,
  status: Schema.Literal("COMPLETE"),
  standings: Schema.Array(
    Schema.Struct({
      playerId: Count,
      competitorId: Count,
      wins: Count,
      losses: Count,
      draws: Count,
    })
  ),
  roundViews: Schema.Array(
    Schema.Struct({
      matches: Schema.Array(
        Schema.Struct({
          player1Id: Schema.NullOr(Count),
          player2Id: Schema.NullOr(Count),
          player1Wins: Count,
          player2Wins: Count,
          draws: Count,
          reported: Schema.Boolean,
          bye: Schema.Boolean,
        })
      ),
    })
  ),
});
const empty = (): { wins: number; losses: number; draws: number } => ({
  wins: 0,
  losses: 0,
  draws: 0,
});
const same = (a: ResultRecord, b: ResultRecord) =>
  a.wins === b.wins && a.losses === b.losses && a.draws === b.draws;

export function normalizeResults(input: unknown) {
  const source = Schema.decodeUnknownSync(Source)(input);
  const rows = new Map(
    source.standings.map((row) => [
      row.playerId,
      { row, matchRecord: empty(), gameRecord: empty() },
    ])
  );
  if (
    rows.size !== source.standings.length ||
    new Set(source.standings.map((row) => row.competitorId)).size !== rows.size
  ) {
    throw new Error(`Event ${source.id}: duplicate player identity`);
  }
  for (const round of source.roundViews) {
    for (const match of round.matches) {
      if (!match.reported) continue;
      const sides = [
        {
          id: match.player1Id,
          wins: match.player1Wins,
          losses: match.player2Wins,
        },
        {
          id: match.player2Id,
          wins: match.player2Wins,
          losses: match.player1Wins,
        },
      ];
      let participants = 0;
      for (const side of sides) {
        const result = side.id === null ? undefined : rows.get(side.id);
        if (!result) {
          if (!match.bye)
            throw new Error(
              `Event ${source.id}: unknown match player ${side.id}`
            );
          continue;
        }
        participants++;
        result.matchRecord[
          side.wins > side.losses
            ? "wins"
            : side.wins < side.losses
              ? "losses"
              : "draws"
        ]++;
        result.gameRecord.wins += side.wins;
        result.gameRecord.losses += side.losses;
        result.gameRecord.draws += match.draws;
      }
      if (participants !== (match.bye ? 1 : 2))
        throw new Error(`Event ${source.id}: invalid match participants`);
    }
  }
  return {
    id: String(source.id),
    entries: [...rows.values()].map(({ row, matchRecord, gameRecord }) => {
      if (!same(row, matchRecord))
        throw new Error(
          `Event ${source.id}, player ${row.competitorId}: standings disagree with reported matches`
        );
      return { playerId: String(row.competitorId), matchRecord, gameRecord };
    }),
  };
}
