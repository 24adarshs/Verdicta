import asyncio
import os
from unittest.mock import AsyncMock, MagicMock

import psycopg
import pytest

from app.config import Settings
from app.health import check_dependencies, check_postgres, check_redis


def test_database_failure_hides_connection_details(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(
        "app.health.psycopg.connect",
        MagicMock(side_effect=psycopg.OperationalError("secret-password")),
    )
    assert asyncio.run(check_postgres("postgresql://secret-password@localhost/db")) == "unavailable"


@pytest.mark.parametrize("vector_installed", [True, False])
def test_database_checks_extension(monkeypatch: pytest.MonkeyPatch, vector_installed: bool) -> None:
    cursor = MagicMock()
    cursor.fetchone.return_value = (1,) if vector_installed else None
    connection = MagicMock()
    connection.cursor.return_value.__enter__.return_value = cursor
    manager = MagicMock()
    manager.__enter__.return_value = connection
    monkeypatch.setattr("app.health.psycopg.connect", MagicMock(return_value=manager))
    assert asyncio.run(check_postgres("postgresql://localhost/db")) == (
        "ok" if vector_installed else "unavailable"
    )
    cursor.execute.assert_called_once_with("SELECT 1 FROM pg_extension WHERE extname = 'vector'")


def test_redis_failure_is_sanitized(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("app.health.Redis.from_url", MagicMock(side_effect=ValueError("secret")))
    assert asyncio.run(check_redis("invalid://secret")) == "unavailable"


def test_timeout_marks_dependency_unavailable(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr("app.health.check_postgres", AsyncMock(side_effect=TimeoutError))
    monkeypatch.setattr("app.health.check_redis", AsyncMock(return_value="ok"))
    result = asyncio.run(check_dependencies(Settings()))
    assert result.status == "degraded"
    assert result.checks == {"postgres_pgvector": "unavailable", "redis": "ok"}


@pytest.mark.integration
@pytest.mark.skipif(os.getenv("RUN_INTEGRATION") != "1", reason="Requires running local services")
def test_real_postgres_pgvector_and_redis() -> None:
    result = asyncio.run(check_dependencies(Settings()))
    assert result.status == "ready", result.model_dump()
