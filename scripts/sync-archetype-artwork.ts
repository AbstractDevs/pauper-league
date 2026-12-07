import { mkdir, readFile, writeFile, rename, access } from "node:fs/promises";
import { Schema } from "effect";
import { validateArchetypes } from "../app/domain/archetype-configuration.ts";

const records = validateArchetypes(
  JSON.parse(await readFile("app/data/archetypes.json", "utf8"))
);
const Text = Schema.String.check(Schema.isMinLength(1));
const Face = Schema.Struct({
  name: Text,
  artist: Schema.optionalKey(Text),
  image_uris: Schema.optionalKey(Schema.Struct({ art_crop: Text })),
});
const Card = Schema.Struct({
  id: Text,
  name: Text,
  set: Text,
  collector_number: Text,
  scryfall_uri: Text,
  artist: Schema.optionalKey(Text),
  image_uris: Schema.optionalKey(Schema.Struct({ art_crop: Text })),
  card_faces: Schema.optionalKey(Schema.Array(Face)),
});
const Saved = Schema.Struct({
  key: Text,
  name: Text,
  set: Text,
  collectorNumber: Text,
  artist: Text,
  sourceUrl: Text,
  image: Text,
});
const manifestPath = "app/data/archetype-artwork.json";
const existing = Schema.decodeUnknownSync(Schema.Array(Saved))(
  JSON.parse(await readFile(manifestPath, "utf8"))
);
const result: Array<typeof Saved.Type> = [];
const seen = new Set<string>();
const headers = {
  "User-Agent": "PauperLeague/1.0",
  Accept: "application/json",
};
for (const { featuredCard: selected } of records) {
  if (!selected) continue;
  const key = `${selected.printingId}-${selected.face ?? "front"}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const image = `cards/archetypes/${key}.jpg`;
  const saved = existing.find(
    (entry) => entry.key === key && entry.image === image
  );
  if (
    saved &&
    (await access(`public/${image}`).then(
      () => true,
      () => false
    ))
  ) {
    result.push(saved);
    continue;
  }
  await new Promise((resolve) => setTimeout(resolve, 120));
  const response = await fetch(
    `https://api.scryfall.com/cards/${selected.printingId}`,
    { headers, signal: AbortSignal.timeout(15000) }
  );
  if (!response.ok)
    throw new Error(
      `Cannot resolve ${key}: Scryfall returned ${response.status}`
    );
  const card = Schema.decodeUnknownSync(Card)(await response.json());
  if (card.id !== selected.printingId)
    throw new Error(`Unexpected printing returned for ${key}`);
  const face =
    selected.face === "back"
      ? card.card_faces?.[1]
      : card.image_uris
        ? card
        : card.card_faces?.[0];
  if (!face?.image_uris?.art_crop || !face.artist)
    throw new Error(`No artwork or artist for ${key}`);
  const url = new URL(face.image_uris.art_crop);
  if (url.protocol !== "https:" || url.hostname !== "cards.scryfall.io")
    throw new Error(`Unexpected image source for ${key}`);
  const imageResponse = await fetch(url, {
    headers: { ...headers, Accept: "image/jpeg" },
    signal: AbortSignal.timeout(15000),
  });
  if (
    !imageResponse.ok ||
    !imageResponse.headers.get("content-type")?.startsWith("image/jpeg")
  )
    throw new Error(`Cannot download JPEG artwork for ${key}`);
  const bytes = new Uint8Array(await imageResponse.arrayBuffer());
  if (
    bytes.length < 3 ||
    bytes[0] !== 255 ||
    bytes[1] !== 216 ||
    bytes[2] !== 255
  )
    throw new Error(`Invalid JPEG artwork for ${key}`);
  await mkdir("public/cards/archetypes", { recursive: true });
  await writeFile(`public/${image}.tmp`, bytes);
  await rename(`public/${image}.tmp`, `public/${image}`);
  result.push({
    key,
    name: face.name,
    set: card.set,
    collectorNumber: card.collector_number,
    artist: face.artist,
    sourceUrl: card.scryfall_uri,
    image,
  });
}
// Replace the manifest only after every selected printing has been resolved.
await writeFile(`${manifestPath}.tmp`, JSON.stringify(result, null, 2) + "\n");
await rename(`${manifestPath}.tmp`, manifestPath);
console.log(`Saved artwork for ${result.length} selected card faces.`);
