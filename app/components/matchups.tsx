import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, FocusEvent } from "react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import { eventPath } from "~/domain/deck";
import {
  headToHeadRecord,
  matchOutcome,
  type MatchupResult,
} from "~/domain/matchups";
import { eventDate } from "~/lib/date";

type RankedColumn = {
  id: string;
  name: string;
  rank: number;
  href: string;
  meetings: readonly MatchupResult[];
};

function OverallRecord({ meetings }: { meetings: readonly MatchupResult[] }) {
  if (!meetings.length) return <span className="matchups-muted">—</span>;

  const { wins, losses, draws } = headToHeadRecord(meetings);
  const balance = (wins - losses) / meetings.length;
  const tone = wins > losses ? "win" : wins < losses ? "loss" : "draw";

  return (
    <span
      className="matchups-score matchups-record"
      data-outcome={tone}
      style={{ "--matchup-strength": Math.abs(balance) } as CSSProperties}
    >
      <span className="sr-only">
        {wins} {wins === 1 ? "match win" : "match wins"}, {losses}{" "}
        {losses === 1 ? "match loss" : "match losses"}
      </span>
      <span aria-hidden="true">
        {wins}–{losses}
      </span>
      {draws > 0 && (
        <small>
          {draws} {draws === 1 ? "draw" : "draws"}
        </small>
      )}
    </span>
  );
}

function keepFocusedControlVisible(event: FocusEvent<HTMLElement>) {
  const scroller = event.currentTarget;
  const focused = event.target;
  if (focused === scroller || !focused.matches(":focus-visible")) return;

  // Native focus scrolling can land underneath the sticky labels.
  requestAnimationFrame(() => {
    if (document.activeElement !== focused) return;
    const label = scroller.querySelector(".matchups-label");
    if (!label) return;

    const control = focused.getBoundingClientRect();
    const scrollport = scroller.getBoundingClientRect();
    const inset = Number.parseFloat(
      getComputedStyle(scroller).scrollPaddingRight
    );
    const left = label.getBoundingClientRect().right + inset;
    const right =
      scrollport.left + scroller.clientLeft + scroller.clientWidth - inset;
    if (control.left < left) scroller.scrollLeft += control.left - left;
    else if (control.right > right)
      scroller.scrollLeft += control.right - right;
  });
}

export function Matchups({
  id,
  playerId,
  columns,
}: {
  id: string;
  playerId: string;
  columns: readonly RankedColumn[];
}) {
  const heading = useId();
  const scoreNote = useId();
  const detailHeading = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<{
    opponent: string;
    match: MatchupResult;
  }>();
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  return (
    <section
      id={id}
      className="section-block matchups"
      aria-labelledby={heading}
    >
      <div className="section-heading">
        <h2 id={heading}>Matchups</h2>
      </div>
      {columns.length ? (
        <>
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Keep focused controls clear of the pinned labels. */}
          <section
            className="table-scroll matchups-scroll"
            aria-label="Head-to-head results"
            onFocus={keepFocusedControlVisible}
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users need to be able to scroll the table.
            tabIndex={0}
          >
            <table
              className="matchups-table"
              aria-labelledby={heading}
              aria-describedby={scoreNote}
            >
              <thead>
                <tr>
                  <th scope="col" className="matchups-label">
                    Player
                  </th>
                  {columns.map((column) => (
                    <th
                      key={column.id}
                      scope="col"
                      data-self={column.id === playerId || undefined}
                    >
                      <span className="matchups-rank">#{column.rank}</span>
                      {column.id === playerId ? (
                        <span className="matchups-player-name">
                          {column.name}
                        </span>
                      ) : (
                        <Link className="matchups-player-name" to={column.href}>
                          {column.name}
                        </Link>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="matchups-label">
                    Meetings
                  </th>
                  {columns.map((column) => {
                    const self = column.id === playerId;
                    return (
                      <td
                        key={column.id}
                        className="matchups-results"
                        data-self={self || undefined}
                      >
                        {self ? (
                          <strong>You</strong>
                        ) : column.meetings.length ? (
                          <ul className="matchups-meetings">
                            {column.meetings.map((match) => (
                              <li
                                key={
                                  match.eventId +
                                  ":" +
                                  match.roundId +
                                  ":" +
                                  match.id
                                }
                              >
                                <button
                                  className="matchups-score"
                                  type="button"
                                  data-outcome={matchOutcome(match)}
                                  data-sweep={
                                    (match.wins === 2 && match.losses === 0) ||
                                    (match.wins === 0 && match.losses === 2) ||
                                    undefined
                                  }
                                  aria-haspopup="dialog"
                                  aria-label={`${match.wins}–${match.losses} vs ${column.name}, ${match.eventName}, Round ${match.round}`}
                                  onClick={() =>
                                    setSelected({
                                      opponent: column.name,
                                      match,
                                    })
                                  }
                                >
                                  {match.wins}–{match.losses}
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="matchups-muted">No matches</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <th scope="row" className="matchups-label">
                    Overall
                  </th>
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      data-self={column.id === playerId || undefined}
                    >
                      <OverallRecord meetings={column.meetings} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </section>
          <p id={scoreNote} className="data-note">
            Game scores put your wins first. Overall shows match records. Byes
            are excluded.
          </p>
        </>
      ) : (
        <p className="data-note">No opponents in this view.</p>
      )}
      <dialog
        ref={dialog}
        className="detail-dialog matchups-dialog"
        aria-labelledby={detailHeading}
        onClose={() => setSelected(undefined)}
      >
        {selected && (
          <>
            <h3 id={detailHeading}>
              {selected.match.wins}–{selected.match.losses} vs{" "}
              {selected.opponent}
            </h3>
            <p className="matchups-muted">
              {eventDate(selected.match.date)} · Round {selected.match.round}
              {selected.match.draws > 0 &&
                ` · ${selected.match.draws} drawn ${selected.match.draws === 1 ? "game" : "games"}`}
            </p>
            <Link
              to={`${eventPath(selected.match.eventId)}#round-${selected.match.roundId}`}
            >
              {selected.match.eventName}
            </Link>
            <form method="dialog">
              <Button type="submit" variant="outline">
                Close
              </Button>
            </form>
          </>
        )}
      </dialog>
    </section>
  );
}
