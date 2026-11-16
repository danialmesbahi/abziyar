# آبزیار (Abziyar)

Farm management and smart advisor platform for shrimp farms. One TypeScript monorepo:

| Path | What |
|---|---|
| `apps/mobile` | Expo app: Android, iOS, web, and desktop as an installable web app |
| `apps/api` | NestJS modular monolith (HTTP API, auth, sync, jobs) |
| `packages/domain` | Pure calculations shared by app and server (population, biomass, FCR, advisor) |
| `packages/db` | PostgreSQL schema (Drizzle), migrations, row level security, tests |
| `packages/sync` | Offline sync protocol (outbox, watermarks, conflicts) |
| `packages/ui`, `packages/tokens` | Design-system components and tokens |

## Run locally

Needs Node 22+, pnpm 10 and PostgreSQL 16+.

```sh
pnpm install
# once per machine, as a PostgreSQL superuser:
DATABASE_ADMIN_URL=postgres://postgres:postgres@localhost:5432/postgres \
ABZIYAR_OWNER_PASSWORD=owner ABZIYAR_APP_PASSWORD=app pnpm --filter @abziyar/db bootstrap
DATABASE_OWNER_URL=postgres://abziyar_owner:owner@localhost:5432/abziyar pnpm db:migrate
pnpm typecheck && pnpm test
```

Tests in `packages/db` create and drop their own database `abziyar_test`
(`TEST_DATABASE_ADMIN_URL`, default `postgres://postgres:postgres@localhost:5432/postgres`).
