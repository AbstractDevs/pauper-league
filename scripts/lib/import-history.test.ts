import { describe, expect, it } from "vitest";
import { importHistory, parseDeck } from "./import-history";
import historyJson from "../../app/data/history-1.json";
import { Schema } from "effect";
import { History } from "../../app/domain/history";
const history = Schema.decodeUnknownSync(History)(historyJson);
import season from "../../app/data/season-1.json";
import { normalizeResults } from "./normalize-results";

const path = "data/tournaments/2026_06_06/2026_06_06.json";
const deckPath = "data/tournaments/2026_06_06/decks/2026_06_06-example.txt";
function source(opponentMatchWinRate?: number | null) {
  return {
    id: 1,
    name: "Event",
    date: "2026-06-06",
    status: "COMPLETE",
    standings: [
      {
        rank: 1,
        playerId: 11,
        competitorId: 7,
        name: "Player",
        archetype: "Food",
        deckUrl: "https://moxfield.com/decks/example" as string | null,
        dropped: false,
        wins: 1,
        losses: 0,
        draws: 0,
        matchPoints: 3,
        omwp: opponentMatchWinRate,
      },
    ],
    roundViews: [
      {
        id: 1,
        number: 1,
        matches: [
          {
            matchId: 1,
            player1Id: 11 as number | null,
            player2Id: null as number | null,
            player1Wins: 2,
            player2Wins: 0,
            draws: 0,
            reported: true,
            bye: true,
          },
        ],
      },
    ],
  };
}
const input = (data = source()) => ({
  path,
  text: JSON.stringify(data),
  decks: [
    {
      path: deckPath,
      text: "2 Lórien Revealed\n1 Lórien Revealed\n\nSIDEBOARD:\n1 Swamp\n",
    },
  ],
});

describe("complete history import", () => {
  it("retains provenance, raw deck contents, registration identity, and awarded bye scores", () => {
    const { history, season } = importHistory([input()]);
    expect(history.players).toEqual([{ id: "7", name: "Player" }]);
    const event = history.events[0]!;
    expect(event.registrations[0]).toMatchObject({
      id: "11",
      playerId: "7",
      archetype: "Food",
      placement: 1,
      deck: {
        status: "captured",
        snapshot: {
          capturedOn: null,
          eventTimeAccuracy: "unverified",
          main: [{ name: "Lórien Revealed", quantity: 3 }],
          rawText: input().decks[0]!.text,
        },
      },
    });
    expect(event.source.sha256).toHaveLength(64);
    expect(event.rounds[0]!.matches[0]).toMatchObject({
      player1Id: "7",
      player2Id: null,
      bye: true,
      player1Wins: 2,
    });
    expect(season.events[0]!.entries[0]!.matchRecord.wins).toBe(1);
    expect(season.events[0]!.entries[0]!.gameRecord.wins).toBe(2);
  });
  it("retains published placement even when rows are out of order or a player dropped", () => {
    const data = source();
    data.standings.push({
      ...data.standings[0]!,
      rank: 1,
      playerId: 22,
      competitorId: 8,
      deckUrl: null,
      dropped: true,
      wins: 0,
      matchPoints: 0,
    });
    data.standings[0]!.rank = 2;
    const { history } = importHistory([input(data)]);
    expect(history.events[0]!.registrations).toMatchObject([
      { placement: 2, dropped: false },
      { placement: 1, dropped: true },
    ]);
  });
  it.each([
    [0.407, 0.407],
    [0, 0],
    [null, null],
    [undefined, null],
  ])("imports opponent match win rate %s as %s", (sourceRate, expected) => {
    const { history } = importHistory([input(source(sourceRate))]);
    expect(history.events[0]!.registrations[0]!.opponentMatchWinRate).toBe(
      expected
    );
  });
  it("keeps missing lists explicit, whether or not a URL was recorded", () => {
    expect(
      importHistory([{ ...input(), decks: [] }]).history.events[0]!
        .registrations[0]!.deck
    ).toEqual({ status: "missing", url: "https://moxfield.com/decks/example" });
    const data = {
      ...source(),
      standings: [{ ...source().standings[0]!, deckUrl: null }],
    };
    expect(
      importHistory([{ path, text: JSON.stringify(data), decks: [] }]).season
        .events[0]!.entries[0]!.hasDecklist
    ).toBe(false);
  });
  it("joins a player across events without losing their registration-time name", () => {
    const second = source();
    second.id = 2;
    second.standings[0]!.playerId = 22;
    second.standings[0]!.name = "New name";
    second.roundViews[0]!.matches[0]!.player1Id = 22;
    const result = importHistory([
      input(),
      { ...input(second), path: "other.json", decks: [] },
    ]);
    expect(result.history.players).toEqual([{ id: "7", name: "New name" }]);
    expect(result.history.events[0]!.registrations[0]!.playerName).toBe(
      "Player"
    );
  });
  it("preserves match draws separately from drawn games", () => {
    const data = source();
    data.standings = [11, 22].map((playerId) => ({
      ...data.standings[0]!,
      playerId,
      competitorId: playerId,
      wins: 0,
      draws: 1,
      matchPoints: 1,
    }));
    Object.assign(data.roundViews[0]!.matches[0]!, {
      bye: false,
      player2Id: 22,
      player1Wins: 1,
      player2Wins: 1,
      draws: 1,
    });
    const result = importHistory([input(data)]);
    expect(result.season.events[0]!.entries[0]).toMatchObject({
      matchRecord: { wins: 0, losses: 0, draws: 1 },
      gameRecord: { wins: 1, losses: 1, draws: 1 },
    });
  });
  it.each([
    [
      "invalid published rank",
      (data: ReturnType<typeof source>) => {
        data.standings[0]!.rank = 0;
      },
    ],
    [
      "opponent match win rate outside the unit interval",
      (data: ReturnType<typeof source>) => {
        data.standings[0]!.omwp = 1.1;
      },
    ],
    [
      "unreported",
      (data: ReturnType<typeof source>) => {
        data.roundViews[0]!.matches[0]!.reported = false;
      },
    ],
    [
      "unknown player",
      (data: ReturnType<typeof source>) => {
        data.roundViews[0]!.matches[0]!.player1Id = 99;
      },
    ],
    [
      "duplicate match",
      (data: ReturnType<typeof source>) => {
        data.roundViews[0]!.matches.push({
          ...data.roundViews[0]!.matches[0]!,
        });
      },
    ],
    [
      "duplicate identity",
      (data: ReturnType<typeof source>) => {
        data.standings.push({ ...data.standings[0]! });
      },
    ],
    [
      "points mismatch",
      (data: ReturnType<typeof source>) => {
        data.standings[0]!.matchPoints = 7;
      },
    ],
    [
      "invalid date",
      (data: ReturnType<typeof source>) => {
        data.date = "2026-02-30";
      },
    ],
    [
      "negative score",
      (data: ReturnType<typeof source>) => {
        data.roundViews[0]!.matches[0]!.player1Wins = -1;
      },
    ],
  ])("rejects %s with source context", (_, mutate) => {
    const data = source();
    mutate(data);
    expect(() => importHistory([input(data)])).toThrow(path);
  });
  it("rejects duplicate events and orphan deck files", () => {
    expect(() =>
      importHistory([input(), { ...input(), path: "other.json", decks: [] }])
    ).toThrow(/Events: duplicate/);
    expect(() =>
      importHistory([
        { ...input(), decks: [{ path: "orphan.txt", text: "1 Swamp" }] },
      ])
    ).toThrow(/orphan.txt/);
  });
});

describe("deck parsing", () => {
  it("sums repeated rows within each board and preserves Unicode names", () => {
    expect(
      parseDeck(
        "1 Lórien Revealed\n2 Lórien Revealed\nSIDEBOARD:\n1 Lórien Revealed",
        "deck.txt"
      )
    ).toEqual({
      main: [{ name: "Lórien Revealed", quantity: 3 }],
      sideboard: [{ name: "Lórien Revealed", quantity: 1 }],
    });
  });
  it.each([
    "0 Swamp",
    "-1 Swamp",
    "1.5 Swamp",
    "Swamp",
    "SIDEBOARD:\n1 Swamp",
    "1 Swamp\nSIDEBOARD:\nSIDEBOARD:",
  ])("rejects malformed deck text %s", (text) => {
    expect(() => parseDeck(text, "deck.txt")).toThrow(/deck.txt/);
  });
});

it("reconciles every stored historical match with the published summary", () => {
  expect(history.events).toHaveLength(7);
  expect(history.players).toHaveLength(17);
  const registrations = history.events.flatMap((e) => e.registrations);
  expect(registrations).toHaveLength(54);
  expect(
    registrations.filter((r) => r.deck.status === "captured")
  ).toHaveLength(52);
  expect(registrations.filter((r) => r.deck.status === "missing")).toHaveLength(
    2
  );
  expect(
    history.events.flatMap((e) => e.rounds.flatMap((r) => r.matches))
  ).toHaveLength(87);
  for (const event of history.events) {
    const summary = season.events.find((e) => e.id === event.id)!;
    const normalized = normalizeResults({
      id: Number(event.id),
      status: "COMPLETE",
      standings: summary.entries.map((r) => ({
        playerId: Number(r.playerId),
        competitorId: Number(r.playerId),
        ...r.matchRecord,
      })),
      roundViews: event.rounds.map((r) => ({
        matches: r.matches.map((m) => ({
          ...m,
          player1Id: Number(m.player1Id),
          player2Id: m.player2Id === null ? null : Number(m.player2Id),
        })),
      })),
    });
    expect(normalized.entries).toEqual(
      summary.entries.map((r) => ({
        playerId: r.playerId,
        matchRecord: r.matchRecord,
        gameRecord: r.gameRecord,
      }))
    );
  }
  const nate = history.events
    .find((e) => e.date === "2026-08-16")!
    .registrations.find((r) => r.playerName === "Nate M")!;
  expect(
    nate.deck.status === "captured"
      ? nate.deck.snapshot.sideboard.reduce((n, c) => n + c.quantity, 0)
      : null
  ).toBe(14);
});
