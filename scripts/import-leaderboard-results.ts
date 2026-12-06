/** Enrich the existing public fixture from its exact, provenance-pinned exports. */
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Schema } from "effect";
import { Season } from "../app/domain/season.ts";
import { normalizeResults } from "./lib/normalize-results.ts";

const sourceRoot = process.argv[2];
if (!sourceRoot)
  throw new Error(
    "Usage: node scripts/import-leaderboard-results.ts <prototype-root>"
  );
const fixture = JSON.parse(await readFile("app/data/season-0.json", "utf8"));
const provenance = JSON.parse(
  await readFile("app/data/provenance.json", "utf8")
);
for (const source of provenance.sources) {
  const bytes = await readFile(resolve(sourceRoot, source.path));
  if (createHash("sha256").update(bytes).digest("hex") !== source.sha256) {
    throw new Error(
      `${source.path}: source differs from the recorded provenance`
    );
  }
  const normalized = normalizeResults(JSON.parse(bytes.toString()));
  const event = fixture.events.find(
    (event: { id: string }) => event.id === normalized.id
  );
  if (!event || event.entries.length !== normalized.entries.length)
    throw new Error(`${source.path}: event/entry count mismatch`);
  for (const entry of event.entries) {
    const result = normalized.entries.find(
      (row) => row.playerId === entry.playerId
    );
    if (!result)
      throw new Error(`${source.path}: missing player ${entry.playerId}`);
    entry.matchRecord = result.matchRecord;
    entry.gameRecord = result.gameRecord;
  }
}
Schema.decodeUnknownSync(Season)(fixture);
await writeFile(
  "app/data/season-0.json",
  JSON.stringify(fixture, null, 2) + "\n"
);
console.log("Reconciled match and game records for all Season 0 entries.");
