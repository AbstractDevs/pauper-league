import { createHash } from "node:crypto";
import { Schema } from "effect";
import {
  EventPlacement,
  History,
  OpponentMatchWinRate,
} from "../../app/domain/history.ts";
import { Season } from "../../app/domain/season.ts";
import {
  normalizeResults,
  SourceStanding,
  SourceMatch,
} from "./normalize-results.ts";

const Count = Schema.Number.check(
  Schema.isInt(),
  Schema.isGreaterThanOrEqualTo(0)
);
const Text = Schema.String.check(Schema.isMinLength(1));
const SourceEvent = Schema.Struct({
  id: Count,
  name: Text,
  date: Text,
  status: Schema.Literal("COMPLETE"),
  standings: Schema.Array(
    Schema.Struct({
      ...SourceStanding.fields,
      rank: EventPlacement,
      omwp: Schema.optionalKey(Schema.NullOr(OpponentMatchWinRate)),
      name: Text,
      archetype: Text,
      deckUrl: Schema.NullOr(Text),
      dropped: Schema.Boolean,
      matchPoints: Count,
    })
  ),
  roundViews: Schema.Array(
    Schema.Struct({
      id: Count,
      number: Count,
      matches: Schema.Array(
        Schema.Struct({
          matchId: Count,
          ...SourceMatch.fields,
        })
      ),
    })
  ),
});
export const hash = (text: string) =>
  createHash("sha256").update(text).digest("hex");
export type InputEvent = {
  path: string;
  text: string;
  decks: { path: string; text: string }[];
};

export function parseDeck(text: string, path: string) {
  const main = new Map<string, number>();
  const sideboard = new Map<string, number>();
  let board = main;
  let separator = false;
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();
    if (!line) return;
    if (line === "SIDEBOARD:") {
      if (separator)
        throw new Error(`${path}:${index + 1}: duplicate SIDEBOARD section`);
      separator = true;
      board = sideboard;
      return;
    }
    const match = /^([1-9]\d*)\s+(.+)$/.exec(line);
    if (!match || !Number.isSafeInteger(Number(match[1])))
      throw new Error(
        `${path}:${index + 1}: expected positive quantity and card name`
      );
    const name = match[2]!;
    const quantity = (board.get(name) ?? 0) + Number(match[1]);
    if (!Number.isSafeInteger(quantity))
      throw new Error(
        `${path}:${index + 1}: quantity exceeds safe integer range`
      );
    board.set(name, quantity);
  });
  if (!main.size) throw new Error(`${path}: empty main deck`);
  const cards = (board: Map<string, number>) =>
    [...board].map(([name, quantity]) => ({ name, quantity }));
  return { main: cards(main), sideboard: cards(sideboard) };
}
function unique(values: readonly (number | string)[], context: string) {
  if (new Set(values).size !== values.length)
    throw new Error(`${context}: duplicate identity`);
}

export function importHistory(inputs: InputEvent[]) {
  if (!inputs.length) throw new Error("No event exports found");
  unique(
    inputs.map((input) => input.path),
    "Source files"
  );
  const players = new Map<string, string>();
  const summaries: Season["events"][number][] = [];
  const events = inputs.map((input) => {
    try {
      const source = Schema.decodeUnknownSync(SourceEvent)(
        JSON.parse(input.text)
      );
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(source.date) ||
        new Date(source.date).toISOString().slice(0, 10) !== source.date
      )
        throw new Error("invalid event date");
      if (!source.standings.length || !source.roundViews.length)
        throw new Error(
          "Completed event must contain registrations and rounds"
        );
      const results = normalizeResults(source);
      unique(
        source.roundViews.map((r) => r.id),
        "Rounds"
      );
      unique(
        source.roundViews.map((r) => r.number),
        "Round numbers"
      );
      unique(
        source.roundViews.flatMap((r) => r.matches.map((m) => m.matchId)),
        "Matches"
      );
      unique(
        input.decks.map((d) => d.path),
        "Deck files"
      );
      const identities = new Map(
        source.standings.map((s) => [s.playerId, String(s.competitorId)])
      );
      const usedDecks = new Set<string>();
      const rounds = source.roundViews.map((round, index) => {
        if (round.number !== index + 1)
          throw new Error(
            `Round ${round.number}: expected consecutive round order`
          );
        const seen = new Set<number>();
        const matches = round.matches.map((match) => {
          const participants = [match.player1Id, match.player2Id].filter(
            (id) => id !== null
          );
          if (participants.length !== (match.bye ? 1 : 2))
            throw new Error(
              `Match ${match.matchId}: invalid bye/participant structure`
            );
          for (const id of participants) {
            if (!identities.has(id))
              throw new Error(`Match ${match.matchId}: unknown player ${id}`);
            if (seen.has(id))
              throw new Error(
                `Round ${round.number}: player ${id} appears more than once`
              );
            seen.add(id);
          }
          if (!match.reported)
            throw new Error(
              `Match ${match.matchId}: completed event contains an unreported match`
            );
          // Normalize either source-side bye into a single participating first side.
          const reverse = match.player1Id === null;
          return {
            id: String(match.matchId),
            player1Id: identities.get(participants[0]!)!,
            player2Id: match.bye ? null : identities.get(match.player2Id!)!,
            player1Wins: reverse ? match.player2Wins : match.player1Wins,
            player2Wins: reverse ? match.player1Wins : match.player2Wins,
            draws: match.draws,
            reported: match.reported,
            bye: match.bye,
          };
        });
        for (const row of source.standings) {
          if (!row.dropped && !seen.has(row.playerId))
            throw new Error(
              `Round ${round.number}: missing active player ${row.playerId}`
            );
        }
        return { id: String(round.id), number: round.number, matches };
      });
      const registrations = source.standings.map((row) => {
        const playerId = String(row.competitorId);
        players.set(playerId, row.name);
        if (row.matchPoints !== row.wins * 3 + row.draws)
          throw new Error(
            `Player ${playerId}: match points disagree with record`
          );
        let deck: History["events"][number]["registrations"][number]["deck"] = {
          status: "missing",
          url: row.deckUrl,
        };
        if (row.deckUrl) {
          const url = new URL(row.deckUrl);
          const match = /^\/decks\/([A-Za-z0-9_-]+)\/?$/.exec(url.pathname);
          if (
            url.hostname !== "moxfield.com" ||
            url.protocol !== "https:" ||
            !match
          )
            throw new Error(
              `Player ${playerId}: unsupported deck URL ${row.deckUrl}`
            );
          const path = `${input.path.slice(0, input.path.lastIndexOf("/"))}/decks/${source.date.replaceAll("-", "_")}-${match[1]}.txt`;
          const file = input.decks.find((d) => d.path === path);
          if (file) {
            usedDecks.add(path);
            deck = {
              status: "captured",
              snapshot: {
                id: `${source.id}:${playerId}`,
                source: { path, sha256: hash(file.text) },
                url: row.deckUrl,
                capturedOn: null,
                eventTimeAccuracy: "unverified",
                rawText: file.text,
                ...parseDeck(file.text, path),
              },
            };
          }
        }
        return {
          id: String(row.playerId),
          playerId,
          playerName: row.name,
          archetype: row.archetype,
          placement: row.rank,
          opponentMatchWinRate: row.omwp ?? null,
          dropped: row.dropped,
          deck,
        };
      });
      const orphan = input.decks.find((d) => !usedDecks.has(d.path));
      if (orphan)
        throw new Error(
          `${orphan.path}: deck file has no matching registration`
        );
      const matches = rounds.flatMap((r) => r.matches);
      summaries.push({
        id: String(source.id),
        name: source.name,
        date: source.date,
        rounds: rounds.length,
        playedMatches: matches.filter((m) => !m.bye).length,
        byes: matches.filter((m) => m.bye).length,
        entries: registrations.map((r) => ({
          playerName: r.playerName,
          archetype: r.archetype,
          hasDecklist: r.deck.status === "captured",
          ...results.entries.find((e) => e.playerId === r.playerId)!,
        })),
      });
      return {
        id: String(source.id),
        name: source.name,
        date: source.date,
        source: { path: input.path, sha256: hash(input.text) },
        registrations,
        rounds,
      };
    } catch (error) {
      throw new Error(
        `${input.path}: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error }
      );
    }
  });
  unique(
    events.map((event) => event.id),
    "Events"
  );
  const history = Schema.decodeUnknownSync(History)({
    id: "season-1",
    name: "Season 1",
    players: [...players].map(([id, name]) => ({ id, name })),
    events,
  });
  const season = Schema.decodeUnknownSync(Season)({
    id: history.id,
    name: history.name,
    events: summaries,
  });
  return { history, season };
}
