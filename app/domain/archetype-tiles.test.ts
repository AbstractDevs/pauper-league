import { expect, it } from "vitest";
import { Schema } from "effect";
import historyData from "../data/history-1.json";
import cards from "../data/card-mana.json";
import { History } from "./history";
import { archetypes } from "./archetype";
import { buildArchetypeTiles } from "./archetype-tiles";

it("combines source labels into one tile and counts each pilot once", () => {
  const history = Schema.decodeUnknownSync(History)(historyData);
  const labels = archetypes.flatMap((archetype) => archetype.sourceLabels);
  const combined = { id: "combined", name: "Combined", sourceLabels: labels };
  const tiles = buildArchetypeTiles(history, [combined], cards);
  const registrations = history.events.flatMap((event) => event.registrations);
  expect(tiles).toHaveLength(1);
  expect(tiles[0]!.entries).toBe(54);
  expect(tiles[0]!.pilots).toBe(
    new Set(registrations.map((entry) => entry.playerId)).size
  );
  expect(tiles[0]!.pilots).toBeLessThan(registrations.length);
});

it("preserves current tile counts and ordering", () => {
  const history = Schema.decodeUnknownSync(History)(historyData);
  const tiles = buildArchetypeTiles(history, archetypes, cards);
  expect(tiles).toHaveLength(27);
  expect(tiles.reduce((sum, tile) => sum + tile.entries, 0)).toBe(54);
  expect(tiles.map((tile) => tile.entries)).toEqual(
    tiles.map((tile) => tile.entries).sort((a, b) => b - a)
  );
  expect(
    tiles.find((tile) => tile.archetype.id === "dimir-poison")
  ).toMatchObject({ entries: 1, pilots: 1, profile: null });
});
