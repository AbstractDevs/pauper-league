import { describe, expect, it } from "vitest";
import { Schema } from "effect";
import source from "../data/history-1.json";
import { History } from "./history";
import { archetypes, archetypeForLabel, buildArchetype } from "./archetype";

const history = Schema.decodeUnknownSync(History)(source);
describe("archetype participation", () => {
  it("maps every registration exactly once and preserves every pilot and captured list", () => {
    const pages = archetypes.map((a) => buildArchetype(history, a.id)!);
    expect(new Set(archetypes.map((a) => a.id)).size).toBe(27);
    expect(pages.reduce((sum, page) => sum + page.entries.length, 0)).toBe(54);
    expect(pages.reduce((sum, page) => sum + page.capturedDecklists, 0)).toBe(
      52
    );
    for (const page of pages) {
      const registrations = history.events
        .flatMap((e) => e.registrations)
        .filter((r) => page.sourceLabels.includes(r.archetype));
      expect(page.pilots.map((p) => p.id).sort()).toEqual(
        [...new Set(registrations.map((r) => r.playerId))].sort()
      );
      expect(page.entries.map((e) => e.event.date)).toEqual(
        page.entries
          .map((e) => e.event.date)
          .sort()
          .reverse()
      );
      expect(
        page.entries.every((e) => page.sourceLabels.includes(e.sourceLabel))
      ).toBe(true);
    }
  });
  it("retains a missing-only archetype and the missing entry in a mixed archetype", () => {
    const poison = buildArchetype(history, "dimir-poison")!;
    expect(poison.pilots.map((p) => p.name)).toEqual(["Dan C"]);
    expect(poison.entries).toHaveLength(1);
    expect(poison.capturedDecklists).toBe(0);
    const gruul = buildArchetype(history, "gruul-eldrazi")!;
    expect(gruul.entries).toHaveLength(5);
    expect(gruul.pilots).toHaveLength(2);
    expect(
      gruul.entries.find((e) => e.deck.status === "missing")?.player.name
    ).toBe("Nick A");
  });
  it("requires deliberate mappings and rejects unknown IDs", () => {
    expect(() => archetypeForLabel("New deck")).toThrow("Unmapped archetype");
    expect(buildArchetype(history, "unknown")).toBeNull();
  });
});
