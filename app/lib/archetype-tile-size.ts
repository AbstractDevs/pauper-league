export type ArchetypeTileSize = "large" | "small";
const storageKey = "pauper-archetype-tile-size";
const changeEvent = "pauper-archetype-tile-size-change";

/** Apply saved sizing before paint, matching the theme initialization. */
export const archetypeTileSizeScript = `(() => {
  let size = 'large';
  try { if (localStorage.getItem('${storageKey}') === 'small') size = 'small'; } catch {}
  document.documentElement.dataset.archetypeTileSize = size;
})();`;

export function getArchetypeTileSize(): ArchetypeTileSize {
  return document.documentElement.dataset.archetypeTileSize === "small"
    ? "small"
    : "large";
}
export function setArchetypeTileSize(size: ArchetypeTileSize) {
  document.documentElement.dataset.archetypeTileSize = size;
  try {
    localStorage.setItem(storageKey, size);
  } catch {
    /* Keep the session preference when storage is unavailable. */
  }
  window.dispatchEvent(new Event(changeEvent));
}
export function subscribeArchetypeTileSize(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  return () => window.removeEventListener(changeEvent, onChange);
}
