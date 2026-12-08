import type { History } from "./history";
import { eventPoints } from "./leaderboard";

const winPoints = eventPoints({ wins: 1, draws: 0 });
const drawPoints = eventPoints({ wins: 0, draws: 1 });

export function orderEventRounds(rounds: History["events"][number]["rounds"]) {
  const points = new Map<string, number>();
  const pointsFor = (playerId: string | null) =>
    playerId === null ? 0 : (points.get(playerId) ?? 0);

  return rounds
    .toSorted((a, b) => a.number - b.number)
    .map((round) => {
      const matches = round.matches
        .filter((match) => match.reported)
        .map((match) => {
          const first = pointsFor(match.player1Id);
          const second = pointsFor(match.player2Id);
          return {
            match,
            higherPoints: Math.max(first, second),
            lowerPoints: Math.min(first, second),
          };
        })
        .sort(
          (a, b) =>
            Number(a.match.bye) - Number(b.match.bye) ||
            b.higherPoints - a.higherPoints ||
            b.lowerPoints - a.lowerPoints
        )
        .map(({ match }) => match);

      // These results count toward the next round's order.
      for (const match of matches) {
        const { player1Id, player2Id, player1Wins, player2Wins, bye } = match;
        if (bye || player1Wins > player2Wins) {
          points.set(player1Id, pointsFor(player1Id) + winPoints);
        } else if (player2Id !== null && player2Wins > player1Wins) {
          points.set(player2Id, pointsFor(player2Id) + winPoints);
        } else if (player2Id !== null) {
          points.set(player1Id, pointsFor(player1Id) + drawPoints);
          points.set(player2Id, pointsFor(player2Id) + drawPoints);
        }
      }
      return { ...round, matches };
    });
}
