# Review team

Every change to a screen passes four owners before commit. They are cheap by design: each one reads only the
changed screens, uses a small model for mechanical checks, and returns a short report.

| Owner | Agent | Model | When |
| --- | --- | --- | --- |
| Wireframe parity: the board must match exactly | `wireframe-parity` | sonnet | Each changed screen |
| Design-system parity: tokens and components only | `design-system-parity` | haiku | Each diff |
| Tests | `test-owner` | haiku | Before each commit |
| Motion where the design system is silent | `motion-designer` | sonnet | New or static screens |

## Order

1. Build.
2. `design-system-parity` and `wireframe-parity` (in parallel).
3. Fix.
4. `motion-designer` if motion is due.
5. `test-owner`.
6. Commit.

## Narrow parity runs

`design:check` reads three optional environment variables, so a run covers only what changed:

- `DESIGN_SCHEMES`: `day`, `night`
- `DESIGN_SIZES`: `phone`, `desktop`
- `DESIGN_PERSONAS`: for example `expert,owner`

The full persona list is in `apps/mobile/e2e/design-reference.check.cjs`.
