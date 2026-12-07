import { describe, expect, it } from "vitest";
import { Schema } from "effect";
import { Season, summarizeSeason } from "./season";
import fixture from "../data/season-1.json";

describe("Season 1 public snapshot", () => {
  it("reconciles source totals and missing lists", () => {
    const season = Schema.decodeUnknownSync(Season)(fixture);
    const summary = summarizeSeason(season);
    expect(summary).toMatchObject({
      events: 7,
      entries: 54,
      capturedDecklists: 52,
      playedMatches: 75,
    });
  });
  it("counts repeated players once and keeps byes out of played matches", () => {
    const entry = {
      playerId: "one",
      playerName: "Player",
      archetype: "Deck",
      hasDecklist: true,
      matchRecord: { wins: 0, losses: 0, draws: 0 },
      gameRecord: { wins: 0, losses: 0, draws: 0 },
    };
    const season: Season = {
      id: "test",
      name: "Test",
      events: [
        {
          id: "a",
          name: "A",
          date: "2026-06-06",
          rounds: 3,
          playedMatches: 2,
          byes: 1,
          entries: [entry],
        },
        {
          id: "b",
          name: "B",
          date: "2026-07-06",
          rounds: 3,
          playedMatches: 3,
          byes: 0,
          entries: [entry],
        },
      ],
    };
    expect(summarizeSeason(season)).toEqual({
      events: 2,
      players: 1,
      entries: 2,
      capturedDecklists: 2,
      playedMatches: 5,
      archetypes: [{ name: "Deck", entries: 2, pilots: 1 }],
    });
  });
  it("rejects negative and fractional counts", () => {
    for (const playedMatches of [-1, 1.5]) {
      expect(() =>
        Schema.decodeUnknownSync(Season)({
          ...fixture,
          events: [{ ...fixture.events[0], playedMatches }],
        })
      ).toThrow();
    }
  });
  it("handles a season without events", () => {
    expect(
      summarizeSeason({ id: "empty", name: "Empty", events: [] })
    ).toMatchObject({ events: 0, players: 0, entries: 0, archetypes: [] });
  });
});
