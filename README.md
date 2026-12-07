# Abstract Pauper

A league for learning, experimenting, and sharing good games. This is the first
static application slice, built from real Season 1 data. Product scope lives in
[the product plan](docs/product-plan.md); domain language lives in
[the glossary](GLOSSARY.md).

See [the development and review workflow](CONTRIBUTING.md) for branches, pull
requests, checks, and merging.

## Run locally

Use Node **26.14.0** (`nvm use`), npm **12.2.3**, and Make (the default macOS
`make` or GNU Make on Linux). Dependencies are pinned and the lockfile is committed.
Run commands from the repository root.

```sh
make install
make dev
```

Open the local URL printed by Vite. Available pages are `/`, `/season-1`, `/leaderboards`,
and `/players/:playerSlug` (for example, `/players/josh-e`) for each Season 1 participant. Archetype detail pages
and the full history import are tracked under [the static-site epic](https://github.com/AbstractDevs/pauper-league/issues/1).
There are no accounts, database, or editing interface yet.

Run `make` or `make help` to list all commands. To build and preview the production
application locally:

```sh
make build
make preview
```

Stop development and preview servers with Ctrl-C.

## Checks

```sh
make check
npx playwright install chromium
make test-e2e
```

`check` runs formatting, Oxlint, route type generation and strict TypeScript,
Vitest, and a production build. Browser tests use the **built static files**, with
no SPA fallback, on desktop and mobile Chromium. CI checks both root hosting and
the GitHub Pages repository path.

```sh
SITE_BASE_PATH=/pauper-league/ make build
SITE_BASE_PATH=/pauper-league/ make test-e2e
```

`make format` formats source. `make test-watch` starts Vitest in watch mode.
Individual checks are available as `make format-check`, `make lint`,
`make typecheck`, and `make test`.
Husky runs staged linting and formatting on commit. Complete checks run in CI.
A local production preview is available through `make preview` after building;
use the same `SITE_BASE_PATH` for build, preview, and browser tests. Set `PORT`
for preview and browser tests when the default port (4173) is already occupied.

To rebuild complete Season 1 history and its leaderboard summary from the provenance-pinned local prototype:

```sh
make import-history PROTOTYPE_ROOT=/path/to/pauper-unwrapped
```

This imports events, registrations, rounds, matches, and captured deck contents; see
[data provenance](app/data/README.md) for its scope.

## Adding commands

The Makefile delegates to npm scripts, which remain the source of command behavior
and can still be run directly. For a new workflow, add or reuse an npm script,
then add a Makefile target with a tab-indented recipe, include it in `.PHONY`, and
add a `## Short description` on its target line so it appears in `make help`.
Use hyphens for Make target names (for example, `format-check` wraps
`format:check`). Document any prerequisites or environment settings here.

## Architecture

- `app/domain/`: Effect schemas and pure statistical functions. No React or
  provider-specific JSON shapes.
- `app/services/league.ts`: the `LeagueData` Effect service and a static
  implementation. Schema failures become `InvalidLeagueData` errors.
- `app/services/overview.server.ts`: the boundary where route loaders run an
  Effect and receive ordinary typed data. These loaders run at build time.
- `app/data/`: normalized public history, derived summaries, and source-file provenance.
- `app/routes/`: page components and loaders.
- `app/components/ui/`: owned shadcn/ui components using Base UI primitives.
- `app/app.css`: Tailwind tokens and the initial editorial visual treatment.

Start learning Effect with `app/services/league.test.ts`: it demonstrates typed
failure handling and replacing a service without changing its consumer. Keep
simple calculations pure and React presentation ordinary. Add abstractions when
there is an actual second behavior to support.

The pages consume a summary of seven completed events. Complete registration,
round, match, and deck snapshot history lives in `app/data/history-1.json`;
`make import-history` rebuilds both artifacts from the pinned sources. The UI
can change while retaining the data-service boundary.

## GitHub Pages

The **Deploy GitHub Pages** workflow validates and publishes only `build/client`
automatically on every push to `main`, including merged pull requests. GitHub Pages
uses **GitHub Actions** as its publishing source. The workflow can also be dispatched
manually from `main` to redeploy. CI runs automatically on pull requests and pushes
to `main`.

The deployment defaults to `/pauper-league/`. Routing, assets, and pre-rendering
share the same base-path setting. `scripts/prepare-static.ts` moves pre-rendered
pages from React Router’s basename directory to the Pages artifact root.
All public pages are generated as HTML so bookmarks and refreshes work without
a runtime server. Player routes use lowercase first-name/last-initial slugs, validated for uniqueness
across participants; source IDs remain the data identity. Routes are enumerated
from the fixture; future dynamic
route pages must also be enumerated for pre-rendering when added. A data/content change
requires rebuilding.

The future domain is **pauper.abstract-games.org** under **abstract-games.org**.
When ready, configure and verify it in GitHub Pages, configure DNS, set the
repository Actions variable `SITE_BASE_PATH` to `/`, and rebuild/deploy. No DNS,
custom-domain setting, or `CNAME` is activated by this foundation.

Backend hosting will be selected later for authentication, private drafts,
imports, and editing. Never place secrets or unpublished data in public fixtures
or browser assets.

## Data and artwork

See [data provenance](app/data/README.md). Card images are cached from the
existing prototype, supplied by Scryfall; Magic: The Gathering imagery belongs
to Wizards of the Coast. This is an independent community project.
