import { expect, it } from "vitest";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

it("syncs no selections and cached selections without a network request", async () => {
  const root = await mkdtemp(join(tmpdir(), "archetype-sync-"));
  try {
    const script = resolve("scripts/sync-archetype-artwork.ts");
    await mkdir(join(root, "app/data"), { recursive: true });
    await mkdir(join(root, "public/cards/archetypes"), { recursive: true });
    const printingId = "00000000-0000-4000-8000-000000000001";
    const key = `${printingId}-front`;
    const image = `cards/archetypes/${key}.jpg`;
    const asset = {
      key,
      image,
      name: "Example",
      artist: "Artist",
      set: "test",
      collectorNumber: "1",
      sourceUrl: "https://scryfall.com",
    };
    await writeFile(join(root, `public/${image}`), "cached image");
    await writeFile(
      join(root, "app/data/archetype-artwork.json"),
      JSON.stringify([asset])
    );
    const record = {
      id: "test",
      name: "Test",
      sourceLabels: ["Test"],
      featuredCard: { printingId },
    };
    await writeFile(
      join(root, "app/data/archetypes.json"),
      JSON.stringify([record])
    );
    const cached = spawnSync(process.execPath, [script], {
      cwd: root,
      encoding: "utf8",
    });
    expect(cached.status, cached.stderr).toBe(0);
    expect(
      JSON.parse(
        await readFile(join(root, "app/data/archetype-artwork.json"), "utf8")
      )
    ).toEqual([asset]);
    await writeFile(
      join(root, "app/data/archetypes.json"),
      JSON.stringify([{ ...record, featuredCard: null }])
    );
    const empty = spawnSync(process.execPath, [script], {
      cwd: root,
      encoding: "utf8",
    });
    expect(empty.status, empty.stderr).toBe(0);
    expect(
      JSON.parse(
        await readFile(join(root, "app/data/archetype-artwork.json"), "utf8")
      )
    ).toEqual([]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
