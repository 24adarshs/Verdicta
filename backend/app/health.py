import asyncio
from collections.abc import Coroutine
from typing import Any, Literal

import psycopg
from pydantic import BaseModel
from redis.asyncio import Redis
from redis.exceptions import RedisError

from app.config import Settings

CheckStatus = Literal["ok", "unavailable"]


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    service: Literal["backend"] = "backend"
    product_name: str


class ReadinessResponse(BaseModel):
    status: Literal["ready", "degraded"]
    checks: dict[str, CheckStatus]


def probe_postgres(url: str) -> CheckStatus:
    try:
        with psycopg.connect(
            url, connect_timeout=2, options="-c statement_timeout=2000"
        ) as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1 FROM pg_extension WHERE extname = 'vector'")
                return "ok" if cursor.fetchone() else "unavailable"
    except (psycopg.Error, OSError, TimeoutError):
        # Do not expose credentials, hostnames, exception text, or database details.
        return "unavailable"


async def check_postgres(url: str) -> CheckStatus:
    # The sync probe in a bounded worker thread supports Windows Proactor event loops.
    return await asyncio.to_thread(probe_postgres, url)


async def check_redis(url: str) -> CheckStatus:
    try:
        async with Redis.from_url(url, socket_connect_timeout=2, socket_timeout=2) as client:
            return "ok" if await client.ping() else "unavailable"
    except (RedisError, OSError, TimeoutError, ValueError):
        return "unavailable"


async def check_dependencies(settings: Settings) -> ReadinessResponse:
    async def bounded(check: Coroutine[Any, Any, CheckStatus]) -> CheckStatus:
        # wait_for bounds queries as well as connection establishment.
        try:
            return await asyncio.wait_for(check, timeout=3)
        except TimeoutError:
            return "unavailable"

    postgres, redis = await asyncio.gather(
        bounded(check_postgres(settings.database_url.get_secret_value())),
        bounded(check_redis(settings.redis_url.get_secret_value())),
    )
    checks: dict[str, CheckStatus] = {"postgres_pgvector": postgres, "redis": redis}
    return ReadinessResponse(
        status="ready" if all(value == "ok" for value in checks.values()) else "degraded",
        checks=checks,
    )
