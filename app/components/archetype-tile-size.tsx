import { useSyncExternalStore } from "react";
import { Grid2X2, Grid3X3 } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  getArchetypeTileSize,
  setArchetypeTileSize,
  subscribeArchetypeTileSize,
} from "~/lib/archetype-tile-size";

export function ArchetypeTileSizeToggle() {
  const size = useSyncExternalStore(
    subscribeArchetypeTileSize,
    getArchetypeTileSize,
    () => "large"
  );
  return (
    <fieldset className="archetype-tile-size">
      <legend className="sr-only">Archetype tile size</legend>
      <Button
        variant={size === "large" ? "default" : "outline"}
        className="tile-size-button"
        aria-label="Large tiles"
        aria-pressed={size === "large"}
        aria-controls="archetype-grid"
        onClick={() => setArchetypeTileSize("large")}
      >
        <Grid2X2 aria-hidden="true" /> Large
      </Button>
      <Button
        variant={size === "small" ? "default" : "outline"}
        className="tile-size-button"
        aria-label="Small tiles"
        aria-pressed={size === "small"}
        aria-controls="archetype-grid"
        onClick={() => setArchetypeTileSize("small")}
      >
        <Grid3X3 aria-hidden="true" /> Small
      </Button>
    </fieldset>
  );
}
