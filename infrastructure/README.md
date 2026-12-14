# Local infrastructure

The root `compose.yaml` owns the four M0 services. `postgres/init.sql` enables pgvector
on the first creation of the PostgreSQL volume. No business tables or seed cases exist yet.
Services bind to loopback on the host. PostgreSQL and Redis retain data in named volumes.
Redis is local development infrastructure and must not be exposed to an untrusted network.
The backend/frontend images run as non-root users. Root `.dockerignore` excludes secrets
and local dependencies from build contexts.

Stopping services with `docker compose down` preserves data. Avoid `down -v`: it deletes
the local database and Redis volumes. If an existing database lacks pgvector, enable it
explicitly with the SQL in `postgres/init.sql`; init scripts only run on empty volumes.

A Redis-backed worker is reserved for M3 when real background work exists.
