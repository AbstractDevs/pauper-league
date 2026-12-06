import { expect, it } from "vitest";
import { normalizeResults } from "./normalize-results";

const source = () => ({
  id: 1,
  status: "COMPLETE",
  standings: [
    { playerId: 101, competitorId: 1, wins: 1, losses: 0, draws: 1 },
    { playerId: 202, competitorId: 2, wins: 0, losses: 0, draws: 1 },
  ],
  roundViews: [
    {
      matches: [
        {
          player1Id: 101,
          player2Id: null,
          player1Wins: 2,
          player2Wins: 0,
          draws: 0,
          reported: true,
          bye: true,
        },
        {
          player1Id: 101,
          player2Id: 202,
          player1Wins: 1,
          player2Wins: 1,
          draws: 1,
          reported: true,
          bye: false,
        },
        {
          player1Id: 101,
          player2Id: 202,
          player1Wins: 0,
          player2Wins: 0,
          draws: 0,
          reported: false,
          bye: false,
        },
      ],
    },
  ],
});
it("joins persistent identities, retains awarded bye scores and draws, and ignores unreported matches", () => {
  expect(normalizeResults(source()).entries).toEqual([
    {
      playerId: "1",
      matchRecord: { wins: 1, losses: 0, draws: 1 },
      gameRecord: { wins: 3, losses: 1, draws: 1 },
    },
    {
      playerId: "2",
      matchRecord: { wins: 0, losses: 0, draws: 1 },
      gameRecord: { wins: 1, losses: 1, draws: 1 },
    },
  ]);
});
it("rejects malformed counts, unfinished events, unknown identities, and inconsistent results", () => {
  const negative = source();
  negative.standings[0]!.wins = -1;
  expect(() => normalizeResults(negative)).toThrow();
  expect(() =>
    normalizeResults({ ...source(), status: "IN_PROGRESS" })
  ).toThrow();
  const mismatch = source();
  mismatch.standings[0]!.wins = 2;
  expect(() => normalizeResults(mismatch)).toThrow(/Event 1, player 1/);
  const unknown = source();
  unknown.roundViews[0]!.matches[1]!.player1Id = 999;
  expect(() => normalizeResults(unknown)).toThrow(/unknown match player 999/);
  const duplicate = source();
  duplicate.standings[1]!.competitorId = 1;
  expect(() => normalizeResults(duplicate)).toThrow(
    /duplicate player identity/
  );
});
