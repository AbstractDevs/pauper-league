import { useSyncExternalStore } from "react";
import { useSearchParams } from "react-router";

export function playerProfilePath(slug: string, view: string) {
  return `/players/${encodeURIComponent(slug)}?view=${encodeURIComponent(view)}`;
}

/** Keep existing /leaderboards bookmarks on Season 1; explicit views are shareable. */
export function selectLeaderboardView<T extends { id: string; query: string }>(
  views: readonly T[],
  requested: string | null
): T {
  const canonical = requested === "season-0" ? "season-1" : requested;
  const view =
    views.find((view) => view.query === canonical || view.id === canonical) ??
    views.find((view) => view.id === "season-1");
  if (!view) throw new Error("No default leaderboard view available.");
  return view;
}

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Static HTML contains Season 1. Apply query selection after hydration to match that HTML. */
export function useLeaderboardView<T extends { id: string; query: string }>(
  views: readonly T[]
): T {
  const [params] = useSearchParams();
  const hydrated = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot
  );
  return selectLeaderboardView(views, hydrated ? params.get("view") : null);
}
