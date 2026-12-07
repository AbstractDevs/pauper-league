import { ArchetypeArt } from "~/components/archetype-art";
import { Link } from "react-router";
import { eventDate } from "~/lib/date";
import { loadArchetype } from "~/services/archetype.server";
import type { Route } from "./+types/archetype";

export async function loader({ params }: Route.LoaderArgs) {
  const archetype = await loadArchetype(params.archetypeId);
  if (!archetype) throw new Response("Archetype not found", { status: 404 });
  return archetype;
}

export const meta: Route.MetaFunction = ({ loaderData }) => [
  { title: `${loaderData?.name ?? "Archetype not found"} — Abstract Pauper` },
];

export default function Archetype({
  loaderData: archetype,
}: Route.ComponentProps) {
  return (
    <div className="archetype-detail">
      <section className="page-intro">
        <Link to="/season-1#archetypes">Back to deck archetypes</Link>
        <ArchetypeArt archetype={archetype} />
        <p className="eyebrow">{archetype.seasonName} · Complete</p>
        <h1 className="standings-title">{archetype.name}</h1>
        <p>Recorded archetype names follow the event exports.</p>
      </section>
      <section className="section-block" aria-label="Archetype statistics">
        <dl className="player-stats">
          <div>
            <dt>Entries</dt>
            <dd>{archetype.entries.length}</dd>
          </div>
          <div>
            <dt>Pilots</dt>
            <dd>{archetype.pilots.length}</dd>
          </div>
          <div>
            <dt>Captured decklists</dt>
            <dd>
              {archetype.capturedDecklists} / {archetype.entries.length}
            </dd>
          </div>
        </dl>
      </section>
      <section aria-labelledby="pilots-heading">
        <div className="section-heading">
          <h2 id="pilots-heading">Every pilot</h2>
        </div>
        <ul className="archetype-pilots">
          {archetype.pilots.map((pilot) => (
            <li key={pilot.id}>
              <Link to={`/players/${pilot.slug}?view=season-1`}>
                {pilot.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="section-block" aria-labelledby="entries-heading">
        <div className="section-heading">
          <h2 id="entries-heading">Event entries</h2>
          <p>Newest first · All registrations included</p>
        </div>
        <p className="data-note">
          Captured decklists may differ from the decks played. Capture dates are
          unknown; missing lists do not remove a pilot or entry.
        </p>
        {archetype.entries.map((entry) => (
          <article className="player-event" key={entry.id}>
            <p className="event-date">{eventDate(entry.event.date)}</p>
            <h3>{entry.event.name}</h3>
            <p className="archetype-entry-pilot">
              <Link to={`/players/${entry.player.slug}?view=season-1`}>
                {entry.player.name}
              </Link>
            </p>
            {entry.deck.status === "missing" ? (
              <p className="data-note">
                Decklist missing — no captured list is available for this entry.
              </p>
            ) : (
              <details className="deck-snapshot">
                <summary>
                  View captured decklist
                  <span className="sr-only">
                    {" "}
                    for {entry.player.name}, {entry.event.name}
                  </span>
                </summary>
                <div className="deck-boards">
                  {(
                    [
                      ["Main deck", entry.deck.main],
                      ["Sideboard", entry.deck.sideboard],
                    ] as const
                  ).map(([label, cards]) => (
                    <section
                      key={label}
                      aria-label={`${label} for ${entry.player.name}, ${entry.event.name}`}
                    >
                      <h4>
                        {label}{" "}
                        <span>
                          (
                          {cards.reduce(
                            (total, card) => total + card.quantity,
                            0
                          )}
                          )
                        </span>
                      </h4>
                      {cards.length ? (
                        <ul>
                          {cards.map((card) => (
                            <li key={card.name}>
                              <span>{card.quantity}</span>
                              <span>{card.name}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p>No cards captured.</p>
                      )}
                    </section>
                  ))}
                </div>
              </details>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}
