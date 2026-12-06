import { expect, it } from "vitest";
import { playerSlug } from "./player-slug";
import { buildLeaderboard } from "./leaderboard";
import { Season } from "./season";
import { Schema } from "effect";
import fixture from "../data/season-0.json";

it("creates readable first-name/last-initial URLs", () => {
  expect(playerSlug("Josh E")).toBe("josh-e");
  expect(playerSlug("  Alex   M. ")).toBe("alex-m");
  expect(playerSlug("José Smith")).toBe("jose-s");
  expect(playerSlug("Anne-Marie B")).toBe("anne-marie-b");
  expect(() => playerSlug("Josh")).toThrow(/first name and last initial/);
});
it("assigns one unique slug per participant while retaining source IDs", () => {
  const players = buildLeaderboard(Schema.decodeUnknownSync(Season)(fixture));
  expect(new Set(players.map((player) => player.slug)).size).toBe(17);
  expect(players.find((player) => player.name === "Josh E")).toMatchObject({
    slug: "josh-e",
    id: "7",
  });
});
it("rejects collisions between distinct participants instead of routing to the wrong player", () => {
  const season = Schema.decodeUnknownSync(Season)(fixture);
  const conflicting = {
    ...season,
    events: season.events.map((event) => ({
      ...event,
      entries: event.entries.map((entry) => ({
        ...entry,
        playerName: "Same N",
      })),
    })),
  };
  expect(() => buildLeaderboard(conflicting)).toThrow(
    /Player URL collision.*same-n/
  );
});
