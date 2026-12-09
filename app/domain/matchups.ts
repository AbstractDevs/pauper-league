import type { History } from "~/domain/history";
import type { ResultRecord } from "~/domain/season";

export type MatchupResult = ResultRecord & {
  id: string;
  eventId: string;
  eventName: string;
  date: string;
  roundId: string;
  round: number;
};

export function matchOutcome({ wins, losses }: ResultRecord) {
  if (wins > losses) return "win";
  if (wins < losses) return "loss";
  return "draw";
}

export function headToHeadRecord(
  meetings: readonly MatchupResult[]
): ResultRecord {
  const wins = meetings.filter(
    (meeting) => matchOutcome(meeting) === "win"
  ).length;
  const losses = meetings.filter(
    (meeting) => matchOutcome(meeting) === "loss"
  ).length;
  return { wins, losses, draws: meetings.length - wins - losses };
}

export function collectMatchups(
  history: History,
  playerId: string,
  eventIds: ReadonlySet<string>
) {
  const results = new Map<string, MatchupResult[]>();
  const events = history.events
    .filter((event) => eventIds.has(event.id))
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        b.id.localeCompare(a.id, "en", { numeric: true })
    );
  for (const event of events) {
    const rounds = [...event.rounds].sort((a, b) => b.number - a.number);
    for (const round of rounds) {
      for (const match of round.matches) {
        if (!match.reported || match.bye || !match.player2Id) continue;
        const first = match.player1Id === playerId;
        if (!first && match.player2Id !== playerId) continue;

        const opponentId = first ? match.player2Id : match.player1Id;
        const meetings = results.get(opponentId) ?? [];
        meetings.push({
          id: match.id,
          eventId: event.id,
          eventName: event.name,
          date: event.date,
          roundId: round.id,
          round: round.number,
          wins: first ? match.player1Wins : match.player2Wins,
          losses: first ? match.player2Wins : match.player1Wins,
          draws: match.draws,
        });
        results.set(opponentId, meetings);
      }
    }
  }
  return results;
}
