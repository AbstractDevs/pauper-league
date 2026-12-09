import type { ResultRecord, Season } from "./season";
import { playerSlug } from "./player-slug";

type RecordKind = "match" | "game";

function winRateParts(record: ResultRecord, kind: RecordKind) {
  const draws = kind === "match" ? record.draws : 0;
  return {
    weightedWins: record.wins + 0.5 * draws,
    total: record.wins + record.losses + draws,
  };
}

export function winPercentage(
  record: ResultRecord,
  kind: RecordKind
): number | null {
  const { weightedWins, total } = winRateParts(record, kind);
  return total ? weightedWins / total : null;
}

/** Compare exact ratios before rounding for display; missing percentages rank as zero. */
function compareRates(a: ResultRecord, b: ResultRecord, kind: RecordKind) {
  const first = winRateParts(a, kind);
  const second = winRateParts(b, kind);
  return (
    second.weightedWins * (first.total || 1) -
    first.weightedWins * (second.total || 1)
  );
}

export function formatRecord(record: ResultRecord) {
  return `${record.wins}–${record.losses}–${record.draws}`;
}

export function formatPercentage(record: ResultRecord, kind: RecordKind) {
  return formatWinRate(winPercentage(record, kind));
}

export function formatWinRate(rate: number | null) {
  return rate === null ? "—" : `${(rate * 100).toFixed(1)}%`;
}
export function eventPoints(record: ResultRecord) {
  return 3 * record.wins + record.draws;
}

export function earnedTrophy(record: ResultRecord) {
  return record.wins === 3 && record.losses === 0 && record.draws === 0;
}

const emptyRecord = (): ResultRecord => ({ wins: 0, losses: 0, draws: 0 });
const addRecords = (a: ResultRecord, b: ResultRecord): ResultRecord => ({
  wins: a.wins + b.wins,
  losses: a.losses + b.losses,
  draws: a.draws + b.draws,
});

type PlayerEvent = {
  id: string;
  name: string;
  date: string;
  archetype: string;
  matchRecord: ResultRecord;
  gameRecord: ResultRecord;
  points: number;
  trophy: boolean;
};

function total(events: readonly PlayerEvent[]) {
  return {
    points: events.reduce((sum, event) => sum + event.points, 0),
    matchRecord: events.reduce(
      (sum, event) => addRecords(sum, event.matchRecord),
      emptyRecord()
    ),
    gameRecord: events.reduce(
      (sum, event) => addRecords(sum, event.gameRecord),
      emptyRecord()
    ),
    trophies: events.filter((event) => event.trophy).length,
  };
}

type Score = Pick<PlayerEvent, "points" | "matchRecord" | "gameRecord">;

function compareScores(a: Score, b: Score) {
  return (
    b.points - a.points ||
    compareRates(a.matchRecord, b.matchRecord, "match") ||
    compareRates(a.gameRecord, b.gameRecord, "game")
  );
}

/** Only points and rank use selected events. Full-season records remain independent. */
export function buildLeaderboard(season: Season) {
  return buildStandings(season.events, 5);
}

/** Count each event once even when seasons overlap. */
export function buildLifetimeLeaderboard(seasons: readonly Season[]) {
  const events = new Map(
    seasons.flatMap((season) => season.events).map((event) => [event.id, event])
  );
  return buildStandings([...events.values()], Infinity);
}

function buildStandings(events: Season["events"], eventLimit: number) {
  const players = new Map<
    string,
    { id: string; name: string; events: PlayerEvent[] }
  >();
  for (const event of [...events].sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)
  )) {
    for (const entry of event.entries) {
      const player = players.get(entry.playerId) ?? {
        id: entry.playerId,
        name: entry.playerName,
        events: [],
      };
      player.name = entry.playerName;
      player.events.push({
        id: event.id,
        name: event.name,
        date: event.date,
        archetype: entry.archetype,
        matchRecord: entry.matchRecord,
        gameRecord: entry.gameRecord,
        points: eventPoints(entry.matchRecord),
        trophy: earnedTrophy(entry.matchRecord),
      });
      players.set(player.id, player);
    }
  }
  const slugOwners = new Map<string, string>();
  const ranked = [...players.values()]
    .map((player) => {
      const slug = playerSlug(player.name);
      const existing = slugOwners.get(slug);
      if (existing !== undefined) {
        throw new Error(
          `Player URL collision: "${slug}" belongs to player IDs ${existing} and ${player.id}. First name and last initial must be unique.`
        );
      }
      slugOwners.set(slug, player.id);
      const counted = [...player.events]
        .sort(
          (a, b) =>
            compareScores(a, b) ||
            b.date.localeCompare(a.date) ||
            b.id.localeCompare(a.id, "en", { numeric: true })
        )
        .slice(0, eventLimit);
      const ids = new Set(counted.map((event) => event.id));
      return {
        ...player,
        slug,
        rank: 0,
        selected: total(counted),
        fullSeason: total(player.events),
        events: player.events
          .map((event) => ({ ...event, counted: ids.has(event.id) }))
          .reverse(),
      };
    })
    .sort(
      (a, b) =>
        compareScores(a.selected, b.selected) ||
        a.name.localeCompare(b.name) ||
        a.id.localeCompare(b.id)
    );
  ranked.forEach((player, index) => {
    const previous = ranked[index - 1];
    player.rank =
      previous && compareScores(previous.selected, player.selected) === 0
        ? previous.rank
        : index + 1;
  });
  return ranked;
}
