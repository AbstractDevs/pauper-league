import savedArtwork from "../data/archetype-artwork.json" with { type: "json" };
import type {
  ArchetypeConfiguration,
  FeaturedCard,
} from "./archetype-configuration";

export type Artwork = {
  key: string;
  name: string;
  set: string;
  collectorNumber: string;
  artist: string;
  sourceUrl: string;
  image: string;
};
export function artworkKey(card: FeaturedCard) {
  return `${card.printingId}-${card.face ?? "front"}`;
}
export function cropPosition(card: FeaturedCard, shape: "wide" | "square") {
  const crop = card.crops?.[shape];
  return `${crop?.x ?? 50}% ${crop?.y ?? 50}%`;
}
export function artworkFor(
  archetype: ArchetypeConfiguration,
  assets: readonly Artwork[] = savedArtwork
) {
  if (!archetype.featuredCard) return undefined;
  return assets.find((art) => art.key === artworkKey(archetype.featuredCard!));
}
