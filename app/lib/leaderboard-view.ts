import { useSyncExternalStore } from "react";
import { useSearchParams } from "react-router";

/** Keep existing /leaderboards bookmarks on Season 0; explicit views are shareable. */
export function selectLeaderboardView<T extends { id: string; query: string }>(
  views: readonly T[],
  requested: string | null
): T {
  const view =
    views.find((view) => view.query === requested || view.id === requested) ??
    views.find((view) => view.id === "season-0");
  if (!view) throw new Error("No default leaderboard view available.");
  return view;
}

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

/** Static HTML contains Season 0. Apply query selection after hydration to match that HTML. */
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
