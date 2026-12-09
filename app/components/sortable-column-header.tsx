import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { FocusEvent } from "react";
import type { SortDirection } from "~/lib/standings-sort";

function revealFocusedButton(event: FocusEvent<HTMLButtonElement>) {
  const button = event.currentTarget;
  if (button.matches(":focus-visible")) {
    button.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

export function SortableColumnHeader({
  label,
  direction,
  onSort,
  className,
  scrollOnFocus,
}: {
  label: string;
  direction: SortDirection | undefined;
  onSort: () => void;
  className?: string;
  scrollOnFocus?: boolean;
}) {
  const Icon =
    direction === "ascending"
      ? ArrowUp
      : direction === "descending"
        ? ArrowDown
        : ArrowUpDown;
  return (
    <th scope="col" className={className} aria-sort={direction}>
      <button
        className="table-sort-button"
        type="button"
        onClick={onSort}
        onFocus={scrollOnFocus ? revealFocusedButton : undefined}
      >
        <span>{label}</span>
        <Icon aria-hidden="true" />
      </button>
    </th>
  );
}
