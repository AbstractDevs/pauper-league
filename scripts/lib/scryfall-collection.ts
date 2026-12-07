const batchSize = 75;

export async function* scryfallCardBatches<CardCollection>(
  names: readonly string[],
  decode: (value: unknown) => CardCollection
) {
  for (let start = 0; start < names.length; start += batchSize) {
    if (start) await new Promise((resolve) => setTimeout(resolve, 120));
    const batch = names.slice(start, start + batchSize);
    const response = await fetch("https://api.scryfall.com/cards/collection", {
      method: "POST",
      headers: {
        "User-Agent": "PauperLeague/1.0",
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ identifiers: batch.map((name) => ({ name })) }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok)
      throw new Error(`Scryfall card lookup failed: ${response.status}`);
    yield { batch, result: decode(await response.json()) };
  }
}

export function findScryfallCard<
  T extends {
    name: string;
    card_faces?: readonly { name: string }[];
  },
>(cards: readonly T[], name: string) {
  const normalizedName = name.toLowerCase();
  return cards.find(
    (card) =>
      card.name.toLowerCase() === normalizedName ||
      card.card_faces?.some(
        (face) => face.name.toLowerCase() === normalizedName
      )
  );
}
