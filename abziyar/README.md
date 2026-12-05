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

Note: the test setups re-run the role bootstrap, which resets the passwords of
`abziyar_owner` and `abziyar_app` on that PostgreSQL server. Use a separate
server for anything that is not a development machine.

### API

```sh
cd apps/api && pnpm build
DATABASE_APP_URL=postgres://abziyar_app:app@localhost:5432/abziyar \
JWT_SECRET=<32+ random chars> OTP_PEPPER=<16+ random chars> pnpm start
```

With `SMS_PROVIDER=dev` (default outside production) the login code is printed to the server log.
