# Offline sync

Farms often have no internet at the pond. The phone saves every entry in its
own database first and sends it when it can. The server decides what is
accepted, numbers every accepted change, and the phones pull those changes in
order.

Code: `packages/sync` (protocol, entity rules, sync engine, record view),
`apps/api/src/sync` (server), `apps/mobile/src/sync` (phone),
`packages/db/migrations/0004` and `0005` (tables, row security, grants).

## Records

Synced tables: `pond_cycles`, `water_readings`, `feedings`, `mortalities`,
`biometries`, `survival_estimates`. Each row has:

| Column | Meaning |
| --- | --- |
| `id` | UUIDv7 made on the phone, so a record has its id before the server sees it |
| `farm_id` | The farm; row security keeps farms apart |
| `version` | 1 at creation, +1 on each accepted edit or delete |
| `seq` | The farm's change number of the last change to this row |
| `created_by` | Set by the database to the signed-in user |
| `occurred_at` | When it happened, by the phone's clock |
| `deleted_at` | Deletes are tombstones, so other phones learn of them |

Who may do what (enforced by row security and by the API):

- The farm expert and the owner record daily data. The storekeeper does not.
- Only the owner starts a pond cycle.
- The expert can never edit or delete a record, so the phone checks every
  entry with the same rules as the server before saving it (`createOp` in
  `apps/mobile/src/sync/record.ts`).
- The owner may edit or delete a daily record within 48 hours of its creation
  (`app.owner_edit_window()`). After that the edit is refused with
  `edit_window_passed`.
- A daily record must fall inside its pond cycle (`before_stocking`,
  `cycle_closed`) and the cycle must belong to that pond and farm.
- One water reading per pond, day and slot (morning, evening); one feeding per
  meal; one biometry and one survival estimate per pond and day
  (`duplicate_slot`).

## Change numbers

Each farm has one counter in `farm_sync.seq`. Every accepted write takes the
next number through `app.next_sync_seq(farm)`, which locks the farm's
`farm_sync` row until the transaction ends. So numbers are given in commit
order: a phone can never see change 11 while change 10 is still uncommitted,
and pulling "everything after my cursor" never skips a change.

## Push: `POST /sync/push`

```json
{ "protocol": 1, "farmId": "…", "ops": [ { "opId": "…", "kind": "create", "entity": "feedings", "recordId": "…", "occurredAt": "…", "data": { … } } ] }
```

At most 200 ops per request, applied in order. Each op runs in its own
savepoint and gets one answer:

- `applied` with the record's new `version` and `seq`.
- `rejected` with a reason from `REJECT_REASONS`. The phone keeps the op and
  its reason for the person to see; nothing is dropped silently.
- `conflict` with `currentVersion`, when an edit's `baseVersion` is not the
  record's version (someone else changed it first). The proposed values are
  kept in `sync_ops.proposed` and nothing is overwritten.

Every answer is stored in `sync_ops`. The same `opId` sent again gets the
stored answer with `repeated: true`, so a phone that lost the response can
safely send again.

## Pull: `GET /sync/pull`

Query: `protocol`, `farmId`, `after` (the phone's cursor), `epoch` (if the
phone has one), `limit` (at most 500). The server reads all tables in one
read-only snapshot and returns the next changes by `seq`, with `next` (the new
cursor) and `hasMore`.

## Epoch: server restored from backup

`farm_sync.epoch` changes when the database is restored from a backup: a
restore does not do this by itself, so every restore runs
`pnpm --filter @abziyar/db rotate-epochs` before the API starts (runbook and
drill: `handoff/verification/dan-20/README.fa.md`). As a fallback, a pull whose
cursor is past the farm's last change, or a new op numbered at or below the
phone's cursor, is treated the same as a new epoch. When a push or pull shows
an epoch other than the phone's, the phone:

1. drops its copy of the farm's records and sets its cursor to 0,
2. marks its applied ops as pending again (the backup may not have them; the
   server answers repeats safely),
3. sends them and pulls everything again.

The phone keeps applied ops for 30 days for this reason.

## Protocol versions

`PROTOCOL_VERSION` in `packages/sync/src/protocol.ts`. When it changes, add the
replaced version to `PROTOCOLS` with its `replacedOn` date. The server keeps
accepting it for 30 days, longer than the 14 days a phone may stay offline.
After that it answers `426 update_required`, which `useSync()` reports as
`problem: 'update_required'`.

## The phone

`apps/mobile/src/sync`:

- `local-db.ts`: the SQLite database. `records` holds each record as the
  server last sent it, `outbox` the phone's own ops in order with their
  answers, `sync_state` the cursor, epoch and last full sync per farm.
  Migrations are a list run by `PRAGMA user_version`; never edit a released one.
- `sqlite-store.ts`: the engine's `LocalStore` on that database. All access is
  serialised through one queue, because on web `withTransactionAsync` is the
  only transaction available.
- `record.ts`: `createOp`, `updateOp`, `deleteOp`. They check the entry and
  throw `InvalidRecord` instead of queuing something the server would refuse.
- `sync-provider.tsx`: `useSync()`. Syncs every farm on sign-in, when the farm
  list arrives, when the app comes to the front, after each new entry, and
  every minute while something waits to be sent. Screens read records with
  `view(farm, entity)` and re-read when `revision` changes.

What a screen shows is `viewRecords`: the server's copy with the phone's own
ops on top. A pending edit raises `version` by one, so the next edit carries
the version the server will have by then.

### Morning rounds

The mobile and web screens start at `GET /me/farms/:farmId/morning`. The API reads membership through Row Level Security. It returns the farm-local date, timezone, epoch, active cycles in visiting order, oxygen threshold and previous usable value for each metric. A pond-level threshold takes precedence over the farm threshold. The daily schedule belongs to the selected farm and date.

Typing and reviewing update an account-, farm- and day-scoped draft. Native uses SQLite. Web verifies online membership on open and stores drafts in IndexedDB. A revision check prevents two tabs overwriting each other. Older scoped drafts can be read from the pilot IndexedDB store or the Expo SQLite database. The original draft is preserved.

Only the explicit final submit creates operations. Web requires a connection to initiate it. Each submitted pond has a stable record ID, operation ID, round ID, measurement time and submission time. The app writes the operations before making the request. Failure to receive a response leaves the same operations available for retry when the farm is reopened. A server restore with a new epoch makes previously accepted operations eligible for replay.

Use the existing protocol-1 push endpoint. A measured row contains `roundId`, `pondId`, `cycleId`, `localDate`, `slot`, `submittedAt`, both numeric measurements and, when recorded, `aeratorStartedAt`. A skipped row carries null measurements and a `skipReason`; `other` also needs a trimmed 4–250 character `skipNote`. The first accepted row fixes round author, farm-local day, slot and submission instant within that farm. An accepted measurement is timestamped at the pond.

Match each result by `opId`. Only `applied` is a receipt of acceptance. A rejected pond can be corrected with its original record ID and a new operation ID. Its accepted siblings stay locked. Executable examples using PostgreSQL are in `apps/api/test/sync.e2e.test.ts`. The optional browser-to-database test is in `apps/api/test/morning-browser.e2e.test.ts`.

For the local two-farm preview, export the mobile workspace with `EXPO_PUBLIC_API_URL=/api` and run `node apps/mobile/e2e/morning-preview.cjs <export-directory> 8475` from the repository root. Its local fixture accepts the sample mobile number 09120000001 and code 24680. The real API integration test uses the actual OTP and RLS services in a disposable database.

## Not done yet

- Ops queued by a user whose membership was revoked get 403 and stay on the
  phone. They should go to the owner for review.
- Persian messages for each reject reason on the phone.
- Signing out keeps the local database. Before a second person can use the
  same phone, sign-out must send what is left and then clear it.
