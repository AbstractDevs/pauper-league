import { readFile, readdir, mkdir, writeFile, rename } from "node:fs/promises";
import { resolve } from "node:path";
import { Schema } from "effect";
import { hash, importHistory, type InputEvent } from "./lib/import-history.ts";

const root = process.argv[2];
const output = process.argv[3] ?? "app/data";
if (!root)
  throw new Error(
    "Usage: node scripts/import-history.ts <prototype-root> [output-directory]"
  );
const FileSource = Schema.Struct({
  path: Schema.String.check(Schema.isMinLength(1)),
  sha256: Schema.String.check(Schema.isPattern(/^[a-f0-9]{64}$/)),
});
const Manifest = Schema.Struct({
  sourceRepository: Schema.String,
  capturedOn: Schema.String,
  sources: Schema.Array(FileSource),
  deckSources: Schema.Array(FileSource),
});
const manifest = Schema.decodeUnknownSync(Manifest)(
  JSON.parse(await readFile("app/data/provenance.json", "utf8"))
);
for (const [name, files] of [
  ["events", manifest.sources],
  ["decks", manifest.deckSources],
] as const) {
  if (new Set(files.map((file) => file.path)).size !== files.length)
    throw new Error(`Provenance ${name}: duplicate source path`);
}
const inputs: InputEvent[] = [];
for (const source of manifest.sources) {
  const text = await readFile(resolve(root, source.path), "utf8");
  if (hash(text) !== source.sha256)
    throw new Error(`${source.path}: source differs from recorded provenance`);
  const directory = `${source.path.slice(0, source.path.lastIndexOf("/"))}/decks`;
  const decks = [];
  for (const name of (await readdir(resolve(root, directory))).sort()) {
    if (!name.endsWith(".txt"))
      throw new Error(`${directory}/${name}: unexpected deck file`);
    const path = `${directory}/${name}`;
    const text = await readFile(resolve(root, path), "utf8");
    const pinned = manifest.deckSources.find((entry) => entry.path === path);
    if (!pinned || pinned.sha256 !== hash(text))
      throw new Error(`${path}: source differs from recorded provenance`);
    decks.push({ path, text });
  }
  inputs.push({ path: source.path, text, decks });
}
if (
  manifest.deckSources.length !==
  inputs.reduce((n, input) => n + input.decks.length, 0)
)
  throw new Error("Captured deck files are missing from the source checkout");
const { history, season } = importHistory(inputs);
const deckSources = history.events.flatMap((event) =>
  event.registrations.flatMap((r) =>
    r.deck.status === "captured" ? [r.deck.snapshot.source] : []
  )
);
await mkdir(output, { recursive: true });
// Validate the entire import before replacing any generated artifact.
for (const [name, value] of Object.entries({
  "history-0.json": history,
  "season-0.json": season,
  "provenance.json": { ...manifest, deckSources },
})) {
  const path = resolve(output, name);
  await writeFile(`${path}.tmp`, JSON.stringify(value, null, 2) + "\n");
  await rename(`${path}.tmp`, path);
}
console.log(
  `Imported ${history.events.length} events, ${history.events.reduce((n, e) => n + e.registrations.length, 0)} registrations, and ${deckSources.length} deck snapshots.`
);
