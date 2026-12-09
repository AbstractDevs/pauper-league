import { useState } from "react";
import type { SortDirection } from "./standings-sort";

export function useStandingsSort<Key extends string>(
  initialKey: Key,
  defaultDirection: (key: Key) => SortDirection
) {
  const [sort, setSort] = useState({
    key: initialKey,
    direction: defaultDirection(initialKey),
  });

  function changeSort(key: Key) {
    setSort((previous) => ({
      key,
      direction:
        previous.key === key
          ? previous.direction === "ascending"
            ? "descending"
            : "ascending"
          : defaultDirection(key),
    }));
  }

  return { sort, changeSort };
}
