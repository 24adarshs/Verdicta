# M0 verification

Verified on 2026-12-15 (Asia/Calcutta), Windows, Python 3.11.9, Next.js 16.4.6.
Scope: the M0 foundation only. The complete product is not implemented.

## Review and changes

- Read all 24 pages of the approved PRD, including embedded screenshot references.
  The Desktop attachment and `docs/reference/Verdicta_PRD.pdf` have identical SHA-256
  hashes, as recorded in `PRD_SUMMARY.md`.
- Reviewed and retained the existing Next.js/FastAPI service-health implementation,
  Compose infrastructure, tests, secret exclusions, and local CI definition.
- Restored the missing version-pinned `backend/requirements-dev.lock`, constrained to
  the existing hash-locked runtime packages. Included the setuptools build dependency.
- Updated Next.js from 16.4.0 to 16.4.6 and applied compatible npm security fixes.
- Added `POSTGRES_PORT` configuration after Windows refused Docker's port 5432 bind.
  The ignored local `.env` uses 15432; its native `DATABASE_URL` uses the same port.
  Existing credentials were preserved. The tracked example keeps default port 5432.
- Updated decisions and setup documentation. No domain screens, schema, workflow,
  authentication, customer datasets, LLM credentials, or remote repository were added.

## Passed checks

| Check | Observed result |
| --- | --- |
| Install restored development lock | Successful |
| Documented editable backend install | Successful with `--no-deps --no-build-isolation` |
| `pip check` | No broken requirements |
| Ruff lint and format check | Passed |
| pytest unit tests | 10 passed; integration test excluded from unit run |
| ESLint and TypeScript | Passed |
| Vitest | 6 passed in 2 files |
| Next.js production build | Passed locally and inside Linux container |
| Online npm security audit after compatible fixes | Zero reported vulnerabilities at verification time |
| Compose configuration | Validated with `--quiet` without printing secrets |
| Container dependency installation | Runtime hash checks and clean `npm ci` succeeded |
| Full `docker compose up --build -d --wait --wait-timeout 180` | Successful; four healthy services |
| Real PostgreSQL/pgvector and Redis integration test | 1 passed |
| Chromium desktop and phone browser tests | 2 passed against complete container stack |
| Native apps with container infrastructure | Same integration and browser checks passed |
| Desktop and phone visual inspection | Readable; live ready states and required notices visible |
| Real Redis outage and recovery | Liveness stayed 200; readiness became 503; PostgreSQL stayed available; readiness recovered to 200 after Redis restart |
| Local configuration initialization | Existing `.env` preserved |
| Git exclusions | `.env`, virtual environment, build output, and scratch files ignored |

The final shared check commands were `python scripts/check.py` and
`python scripts/check.py --stack`. Chromium was installed for Playwright. The native
application processes used during portability checks were stopped before the container
stack took over their ports. The four containers remain running for local inspection.

## Inspect locally

- Setup page: http://127.0.0.1:3000
- API documentation: http://127.0.0.1:8000/docs
- Backend liveness/readiness: `/health` and `/ready` on port 8000
- Frontend liveness/readiness: `/api/health` and `/api/readiness` on port 3000
- Host database port on this machine: 15432. Container database port: 5432.

Restart with `docker compose up -d --wait`. Follow README for a rebuild, native development,
individual checks, and the Redis learning exercise. `docker compose down` preserves volumes.

## Limits and observations

Docker Desktop initially stalled; opening the installed application recovered its engine.
Initial sandbox restrictions blocked child processes and online downloads; approved tool
execution was required. These are resolved local setup issues, not successful test results.

The installed FastAPI/Starlette test client emits an upstream deprecation warning about
httpx. All tests pass; migration to its replacement is deferred until the supported client
contract is reviewed. Playwright also emitted a harmless console colour environment warning.

The GitHub Actions definition is stored locally; hosted GitHub CI has not run. No production
deployment, full accessibility audit, business security controls, or PRD case-workflow
acceptance tests are claimed. M1-M9 require their subsequent authorised milestones.
