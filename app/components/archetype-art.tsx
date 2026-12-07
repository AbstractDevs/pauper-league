import { Layers } from "lucide-react";
import { useArtworkImage } from "~/lib/use-artwork-image";
import type { ArchetypeConfiguration } from "~/domain/archetype-configuration";
import { artworkFor, cropPosition } from "~/domain/archetype-artwork";

export function ArchetypeArt({
  archetype,
  shape = "wide",
}: {
  archetype: ArchetypeConfiguration;
  shape?: "wide" | "square" | "icon";
}) {
  const artwork = artworkFor(archetype);
  const { failed, imageProps } = useArtworkImage(artwork?.image);
  if (!artwork || !archetype.featuredCard || failed)
    return shape === "icon" ? (
      <span
        className="archetype-icon archetype-icon-fallback"
        aria-hidden="true"
      >
        <Layers />
      </span>
    ) : null;
  if (shape === "icon")
    return (
      <img
        className="archetype-icon"
        src={`${import.meta.env.BASE_URL}${artwork.image}`}
        alt=""
        width={80}
        height={80}
        loading="lazy"
        style={{
          objectPosition: cropPosition(archetype.featuredCard, "square"),
        }}
        {...imageProps}
      />
    );
  return (
    <figure className={`archetype-art archetype-art-${shape}`}>
      <img
        src={`${import.meta.env.BASE_URL}${artwork.image}`}
        alt=""
        width={shape === "wide" ? 800 : 80}
        height={shape === "wide" ? 240 : 80}
        loading="lazy"
        style={{ objectPosition: cropPosition(archetype.featuredCard, shape) }}
        {...imageProps}
      />
      <figcaption>
        {artwork.name} · Art by {artwork.artist} · © Wizards of the Coast
      </figcaption>
    </figure>
  );
}
