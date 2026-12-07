import { useArtworkImage } from "~/lib/use-artwork-image";
import { ImageOff } from "lucide-react";
import { Link } from "react-router";
import type { ArchetypeConfiguration } from "~/domain/archetype-configuration";
import { artworkFor, cropPosition } from "~/domain/archetype-artwork";
import type { archetypeColorProfile } from "~/domain/archetype-colors";

const colorNames = {
  W: "White",
  U: "Blue",
  B: "Black",
  R: "Red",
  G: "Green",
  C: "Colorless",
};
export function ArchetypeTile({
  archetype,
  entries,
  pilots,
  profile,
}: {
  archetype: ArchetypeConfiguration;
  entries: number;
  pilots: number;
  profile: ReturnType<typeof archetypeColorProfile>;
}) {
  const artwork = artworkFor(archetype);
  const { failed, imageProps } = useArtworkImage(artwork?.image);
  const showArtwork = artwork && archetype.featuredCard && !failed;
  const total =
    profile?.segments.reduce((sum, segment) => sum + segment.weight, 0) ?? 0;
  const profileLabel = profile
    ? `Mana symbols: ${profile.segments.map(({ color, weight }) => `${colorNames[color]} ${Math.round((weight / total) * 100)}%`).join(", ")}. Based on ${profile.source.playerName}'s captured deck from ${profile.source.eventName}.`
    : "Colors unknown: no captured decklist.";
  const titleId = `archetype-${archetype.id}`;
  return (
    <Link
      className="archetype-card"
      to={`/archetypes/${archetype.id}`}
      aria-labelledby={titleId}
    >
      {showArtwork ? (
        <div className="archetype-tile-art">
          <img
            src={`${import.meta.env.BASE_URL}${artwork.image}`}
            alt=""
            width={800}
            height={435}
            loading="lazy"
            style={{
              objectPosition: cropPosition(archetype.featuredCard!, "wide"),
            }}
            {...imageProps}
          />
        </div>
      ) : (
        <div className="archetype-tile-art archetype-tile-placeholder">
          <ImageOff aria-hidden="true" />
          <span>
            {archetype.featuredCard
              ? "Artwork unavailable"
              : "No artwork selected"}
          </span>
        </div>
      )}
      {profile ? (
        // The CSS segments form a single graphic without an image source.
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        <div className="mana-profile" role="img" aria-label={profileLabel}>
          {profile.segments.map(({ color, weight }) => (
            <span
              key={color}
              className={`mana-segment mana-${color.toLowerCase()}`}
              style={{ flexGrow: weight }}
              aria-hidden="true"
            >
              <span>{color}</span>
            </span>
          ))}
        </div>
      ) : (
        <p className="mana-profile-unknown">
          <span>Colors unknown</span>
          <span className="sr-only"> — no captured decklist</span>
        </p>
      )}
      <div className="archetype-tile-body">
        <h3 id={titleId}>{archetype.name}</h3>
        <p className="archetype-tile-counts">
          {entries} {entries === 1 ? "entry" : "entries"} · {pilots}{" "}
          {pilots === 1 ? "pilot" : "pilots"}
        </p>
      </div>
    </Link>
  );
}
