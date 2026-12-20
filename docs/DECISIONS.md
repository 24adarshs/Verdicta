# Architectural decisions

Date: 2026-10-08 (Asia/Calcutta). Scope: M0 setup only.

## 001 - Follow the approved milestone boundaries
Use root `frontend/`, `backend/`, `infrastructure/`, `policies/`, `datasets/`, and
`evaluations/` directories. Choose Next.js App Router + TypeScript, FastAPI + Pydantic,
PostgreSQL 17 + pgvector, and Redis. Install only M0 dependencies. SQLAlchemy/Alembic and
JWT/RBAC belong to M1; LangGraph, LLMClient, SSE, and a real Redis-backed worker belong to
M3. No empty agent implementations, scripted metrics, or seeded financial outcomes in M0.
Reason: Section 16 prioritises a working foundation before the domain workflow.

## 002 - Separate liveness from readiness
`GET /health` reports that the backend can respond and supplies its configured display
name. `GET /ready` performs bounded PostgreSQL/pgvector and Redis checks, returns 200 only
when both pass, otherwise 503 with sanitised statuses. PostgreSQL readiness checks the
installed `vector` extension, not just an open TCP port. Next.js has equivalent local
liveness and aggregate readiness routes, and its setup page fetches live checks on every
request. Liveness must not imply dependency health. Do not disclose URLs/passwords/errors.

## 003 - Local configuration and secrets
Use one ignored root `.env`, with `.env.example` tracked. `scripts/init_env.py` creates a
unique database password, refuses to overwrite existing configuration, and never prints
secrets. `PRODUCT_NAME` is the single runtime display-name setting; the frontend gets it
from backend health. Internal package/service identifiers need not change when branding
changes. Docker excludes `.env`, dependencies, uploads, and the reference PDF from images.
All host ports bind to loopback; application images run as non-root. This Compose file is
local development infrastructure, not a public deployment. No LLM key or JWT secret in M0.

## 004 - Human control and mandatory policy
Interpret mandatory rules as deterministic constraints on recommendations/permitted
human actions, never an automated final decision. An unresolved manual-review rule cannot
yield an Approve recommendation; a Reject recommendation needs an explicit mandatory
rejection clause. Human decision authority and enforceable policy boundaries will be
defined in M1/M5. Scores/counterfactuals always remain deterministic. Every material claim
requires evidence and every rule a versioned clause. Nothing in M0 decides financial cases.

## 005 - Safe interpretation of PRD ambiguities
See `PRD_SUMMARY.md` for the full review. Use synthetic data first; properly licensed
public datasets are allowed by the human instruction only after provenance review.
No prototype HTML or separate screenshots were supplied, so use the PDF's embedded
screenshots as reference and revisit missing detail in M4. Public health endpoints are
an explicit M0 exception to later JWT/RBAC; they contain no business data. Clear maps to
Approve; document quarantine is separate from human case decisions. Re-review must not
silently overwrite a decision. Zero-sample metrics and absent neighbours show unavailable.

## 006 - Reproducible verification without remote repository creation
Use npm workspaces + `package-lock.json`; Python 3.11 virtual environment + a pip-tools
hash-locked runtime and version-pinned development lock constrained to that runtime.
Compose uses versioned image tags instead of `latest`;
these tags remain mutable, so digest pinning is deferred to deployment hardening.
Use Ruff for Python lint/format, ESLint and TypeScript for frontend checks, pytest for API
and dependencies, Vitest for frontend health handling, and Playwright for live desktop/mobile
smoke tests. `scripts/check.py` is the shared local/CI entry point. A GitHub Actions workflow
is stored locally as the PRD's CI deliverable; it will not run remotely until the user later
authorises creating/pushing a repository. Verify equivalent commands locally first.

Use ESLint's and typescript-eslint's maintained recommended rules for M0 rather than
`eslint-config-next`: the installed Next ESLint plugin pulled `braces` <=3.0.3 through
fast-glob/micromatch, reported vulnerable by npm (GHSA-vfj7-8cjw-p6xm), with no patched
braces release available at setup time. Do not force-downgrade Next.js to remove a dev-only
advisory. Revisit Next/React-specific lint rules when the frontend grows in M4.

## 007 - First boot infrastructure and operations
Enable pgvector with a PostgreSQL init script on first volume creation. Use named PostgreSQL
and Redis volumes, health-based startup dependencies, and explicit readiness checks.
`docker compose down` preserves data; deletion of volumes is not a routine setup command.
An existing volume missing pgvector requires explicit extension creation. Native development
can run frontend/backend while Compose supplies only PostgreSQL and Redis. Workers are
deferred until there is real background work to execute.

## 008 - Portable health probes
Use a synchronous psycopg probe in `asyncio.to_thread`, with connection and SQL statement
timeouts plus an overall async deadline. psycopg's async connection cannot use Windows
Proactor loops, which the installed Uvicorn selects for a normal native server. The thread
probe avoids platform-specific server-loop configuration and keeps the FastAPI event loop
responsive. Redis uses its asynchronous client. Browser smoke tests can inspect genuine
degraded states; `scripts/check.py --stack` explicitly requires every dependency to be ready.

## 009 - Review of the existing M0 foundation (2026-12-15)
Re-read all 24 PRD pages and confirmed the supplied Desktop PDF and approved reference
have the same SHA-256 recorded in PRD_SUMMARY.md. Preserve the existing M0 architecture;
the broad request to build the product does not explicitly change the M0-only boundary
in the human-provided workspace instructions. No M1 functionality is added.

Restore the missing `backend/requirements-dev.lock`, which README and CI already require.
Pin development dependencies against `requirements.lock`; runtime packages remain hashed.
Include setuptools explicitly in the development lock so the documented editable install
with `--no-build-isolation` has its required build backend. Development-only cross-platform
hash generation downloads unnecessary platform wheels, so use version pins there.

Patch Next.js from 16.4.0 to the 16.4 maintenance line (minimum 16.4.5) following the vendor
advisory at https://nextjs.org/blog/november-2026-security-release. Apply compatible npm
audit fixes for the existing tooling and retain the resulting exact dependency lock.
Offline audit output is insufficient: query advisories online during this verification.
Verification results and operational limitations belong in M0_VERIFICATION.md.

## 010 - Configurable local database port
Docker could not bind host port 5432 on this Windows machine. Expose `POSTGRES_PORT`
(default 5432) so local development can select an available port without changing system
settings or stopping unrelated services. Native `DATABASE_URL` must use the same host
port; containers continue to use postgres:5432. Record the actual local port in verification.

## 011 - Authorised GitHub repository (2026-12-21)
The user explicitly requested a repository under `24adarshs` and upload of everything built
so far, overriding the earlier prohibition on remote repository creation. Create
`https://github.com/24adarshs/Verdicta` as private because public visibility was not requested.
Push the existing verified M0 history and this documentation update using the saved GitHub
sign-in. Keep local `.env`, credentials, dependencies, generated output, and scratch files
excluded. The approved reference PRD is part of the project source and is included.
M1 remains unauthorised. The M0 verification record preserves its original verification date;
repository publication does not imply that subsequent hosted CI has passed.

## 012 - Public visibility authorised (2026-12-21)
The user explicitly requested making `24adarshs/Verdicta` public. Change its visibility
to public and verify unauthenticated access through GitHub. Source exclusions and
milestone scope continue to apply. A repository can be found in the profile's Repositories
tab; the Overview's popular/pinned repositories are not an exhaustive repository list.
