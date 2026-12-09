import { Link } from "react-router";

export function ScoringRules({ lifetime = false }: { lifetime?: boolean }) {
  return (
    <details className="scoring-rules" id="scoring">
      <summary>How provisional scoring works</summary>
      <p>
        These are exploratory league rules, not confirmed historical official
        standings.
      </p>
      {lifetime ? (
        <p>
          Every completed league event counts toward lifetime points: 3 per
          match win, 1 per draw, and 0 per loss. There is no best-five cap. Rank
          is ordered by total points, then match win percentage, then game win
          percentage across all events. Exact ties share ranks.
        </p>
      ) : (
        <>
          <p>
            Each match win earns 3 points, each draw 1, and each loss 0. Your
            five highest-point completed events count; if you attended fewer
            than five, all count. Equal-point events are selected by match win
            percentage, then game win percentage, then most recent date. An
            otherwise identical selection uses the higher event ID.
          </p>
          <p>
            Rank uses counted points, then match win percentage and game win
            percentage across those same selected events. Percentages use
            combined records, not an average of event percentages. Players still
            tied share a rank, with the next positions skipped (1, 2, 2, 4).
            Names only order tied players on screen.
          </p>
        </>
      )}
      <p>
        Match win percentage counts a draw as half a win and includes it in
        total matches. Game win percentage divides wins by wins plus losses.
        Missing percentages show as “—” and rank as zero. Byes count as awarded
        match wins and game scores.
      </p>
      <p>
        Trophies mark exactly 3 wins, 0 losses, and 0 draws in a completed
        event, including byes. Trophies, events attended, and displayed records
        cover {lifetime ? "all completed events" : "the full season"}.{" "}
        {lifetime
          ? "Every event counts toward points and rank."
          : "Only points and rank use the selected five events."}{" "}
        Records are wins–losses–draws.
      </p>
      <p>
        Column sorting changes display order, not season ranks. Record columns
        sort by wins, then fewer losses, then draws (reversed for ascending).
        Percentages sort before rounding, with undefined values last. Select a
        player to see their counted events and{" "}
        {lifetime ? "lifetime" : "full-season"} statistics.{" "}
        <Link to="/season-1">Explore Season 1</Link>.
      </p>
    </details>
  );
}
