# Verdicta - M0 setup

An Agentic FinTech Risk & Compliance workspace under development. **Verdicta is a working
name**, configured through `PRODUCT_NAME`. AI recommends; an authorised human always makes
the final decision. Synthetic demonstration data only at this stage.

M0 contains real service health checks, a minimal setup page, local infrastructure, lint,
tests, and a CI definition. It contains no customer cases, financial scores, metrics, agent
workflow, authentication, or decision endpoints. M1 and later milestones are not implemented.
No LLM API key is needed. Source repository: [24adarshs/Verdicta](https://github.com/24adarshs/Verdicta)
(public, created and made public with the user's authorisation on 2026-12-21).

Read the [approved PRD](docs/reference/Verdicta_PRD.pdf), [complete review](docs/PRD_SUMMARY.md),
[architecture decisions](docs/DECISIONS.md), and [verification record](docs/M0_VERIFICATION.md).

## Run the complete local stack (PowerShell)

From `C:\Users\Adarsh\OneDrive\Desktop\Verdicta`:

```powershell
python scripts/init_env.py
docker desktop start
docker compose up --build -d --wait --wait-timeout 180
docker compose ps
```

`init_env.py` creates ignored local configuration and a random database password, preserving
an existing `.env`. `docker desktop start` starts the installed Docker Desktop Linux engine
if it is stopped. `compose up` builds the apps, starts the four services, and waits for health.
First boot needs internet for images/packages and can take several minutes before the health
wait begins. Docker Desktop requires its Windows virtualisation/WSL prerequisites.

Open [setup page](http://127.0.0.1:3000), [API docs](http://127.0.0.1:8000/docs),
[backend liveness](http://127.0.0.1:8000/health), [backend readiness](http://127.0.0.1:8000/ready),
and [frontend readiness](http://127.0.0.1:3000/api/readiness).

```powershell
Invoke-RestMethod http://127.0.0.1:8000/health
Invoke-RestMethod http://127.0.0.1:8000/ready
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c "SELECT extname, extversion FROM pg_extension;"'
docker compose exec redis redis-cli ping
docker compose logs --tail 100 backend frontend
docker compose down
```

`health` answers even when dependencies fail. `ready` checks PostgreSQL with the vector
extension and Redis, returning HTTP 503 when unavailable. `exec` inspects services directly;
Redis should return `PONG`. `logs` shows recent application output. `down` stops the stack
and preserves named volumes. Avoid `down -v`, which destroys local stored data.

## Install local tooling and verify

Required: Node.js >=22.14, npm, Python 3.11, Git, Docker Desktop with Linux containers.
Use the committed dependency locks. No virtual-environment activation is needed:

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/python.exe -m pip install -r backend/requirements-dev.lock
backend/.venv/Scripts/python.exe -m pip install --no-deps --no-build-isolation -e backend
npm ci
npx playwright install chromium
python scripts/check.py
python scripts/check.py --stack
```

The first check runs Python lint/format/unit tests, ESLint, TypeScript, Vitest, the Next.js
production build, and secret-safe Compose validation. `--stack` requires the running complete
stack and runs real database/Redis integration checks plus Playwright desktop/mobile smoke
tests. Linux uses `backend/.venv/bin/python`; Playwright CI installs browser system dependencies.
`npm run test:e2e` alone can also inspect genuine degraded native-app states; only `--stack`
requires all dependencies to be ready. A passing degraded-page smoke test is not proof of
complete-stack health.
The CI definition runs the same checks and starts a fresh Compose stack on pushes and
pull requests. Inspect hosted runs in [GitHub Actions](https://github.com/24adarshs/Verdicta/actions).
See the verification record for what actually ran locally.

## Develop with hot reload

Start infrastructure only (stop app containers first if they already occupy the ports):

```powershell
docker compose stop frontend backend
docker compose up -d postgres redis
backend/.venv/Scripts/python.exe -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

In another terminal in the project root:

```powershell
npm run dev
```

The native apps read root `.env`; Compose replaces container URLs with internal service
names. Edit `PRODUCT_NAME` in `.env` and restart apps (`docker compose up -d --force-recreate
backend frontend` for Compose) to rename the product. Backend URLs/secrets stay on the server.

## Important files and concepts

| File/directory | Purpose |
| --- | --- |
| `AGENTS.md` | Product invariants, milestone scope, teaching rules for implementation agents |
| `.gitignore`, `.dockerignore` | Keep secrets, uploaded data, dependencies, generated output out of Git/images |
| `.env.example`, `scripts/init_env.py` | Configuration contract and safe creation of ignored local values |
| `compose.yaml` | Four services, loopback ports, persistent volumes, health-based startup |
| `frontend/src/app/page.tsx` | Minimal server-rendered setup page with real service results |
| `frontend/src/lib/health.ts` | Validates live backend responses and fails visibly on unavailable/invalid data |
| `frontend/src/app/api/` | Frontend liveness and aggregate readiness endpoints |
| `frontend/src/app/globals.css` | Minimal responsive PRD colour tokens; full UI/theme/font work is M4 |
| `frontend/next.config.mjs` | Next.js configuration and root local environment loading |
| `frontend/package.json`, root lock | Frontend commands and reproducible npm dependencies |
| `frontend/tests/`, `frontend/e2e/` | Unit checks and real browser/stack smoke tests |
| `backend/app/main.py` | FastAPI application factory and public operational endpoints |
| `backend/app/config.py` | Pydantic validates configuration; secret values have masked representations |
| `backend/app/health.py` | Bounded real PostgreSQL/pgvector and Redis readiness checks |
| `backend/pyproject.toml`, `requirements*.lock` | Python package, Ruff/pytest settings, hashed runtime and pinned development dependencies |
| `backend/tests/` | Liveness, failure handling, extension detection, and opt-in real service checks |
| `backend/Dockerfile`, `frontend/Dockerfile` | App image builds and non-root runtime users |
| `infrastructure/postgres/init.sql` | Enables pgvector on first database boot; no domain schema yet |
| `policies/`, `datasets/`, `evaluations/` | Reserved locations with provenance/versioning rules |
| `scripts/check.py`, `.github/workflows/ci.yml` | Consistent local and future remote validation |
| `docs/` | PRD reference, summary, decisions, validation evidence |

Next.js renders the setup page on its server and calls FastAPI. Pydantic defines/validates
API shapes. PostgreSQL will later persist evidence, policies, runs, and decisions; pgvector
adds similarity search for policy retrieval. Redis will support background work in M3.
Docker Compose connects services by name, while native tools connect through localhost.

```mermaid
flowchart LR
  Browser -->|localhost:3000| Next[Next.js]
  Next -->|HTTP, server only| API[FastAPI]
  API -->|readiness query| PG[PostgreSQL + pgvector]
  API -->|PING| Redis
```

## Individual commands and troubleshooting

`npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e`
run the individual frontend checks. From `backend/`, use `.venv/Scripts/python.exe -m pytest`
for unit tests. From the root, `backend/.venv/Scripts/python.exe -m ruff check backend scripts`
checks Python style. Ruff `format` applies formatting; `format --check` verifies it.

If Docker cannot connect, inspect `docker desktop status` and `docker info`. If a port is
occupied, stop that project's native server or app container before starting another.
If readiness is degraded, inspect service logs and the PostgreSQL extension list. An old
volume will not rerun init SQL; add the extension explicitly instead of deleting data.
Changing `.env`'s database password does not change an existing database user's password.
If Windows reserves port 5432 or another service uses it, set `POSTGRES_PORT=15432` in
`.env` and change only the port in `DATABASE_URL` to `15432` for native development.
Container connections still use port 5432. Recreate the PostgreSQL container after changing
the published port; the named volume is preserved.
Do not print `docker compose config` without `--quiet`: expanded configuration includes secrets.

## Data and limitations

No external customer datasets or third-party policy documents are included in M0, so no
public dataset licence has been assumed. Future imports require explicit licence/provenance
records. The supplied PRD is retained as the project's approved reference.
This local foundation is not a production deployment; authentication, domain persistence,
audit trails, agents, and business safeguards arrive in their specified milestones.

## Learning exercise

Run the stack and inspect `/health` and `/ready`. Stop Redis with `docker compose stop redis`,
refresh the setup page, and observe that backend liveness still returns 200 while readiness
returns 503. Explain why those checks differ. Restore Redis with `docker compose start redis`
and verify readiness returns to 200. No financial decision or stored case changes in this exercise.
