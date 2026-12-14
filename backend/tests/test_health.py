from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.health import ReadinessResponse
from app.main import create_app


def test_liveness_and_configurable_name() -> None:
    client = TestClient(create_app(Settings(product_name="Renamed workspace")))
    assert client.get("/health").json() == {
        "status": "ok",
        "service": "backend",
        "product_name": "Renamed workspace",
    }


@pytest.mark.parametrize("failed_dependency", [None, "postgres_pgvector", "redis"])
def test_readiness_status_codes(monkeypatch: pytest.MonkeyPatch, failed_dependency: str) -> None:
    checks = {"postgres_pgvector": "ok", "redis": "ok"}
    if failed_dependency:
        checks[failed_dependency] = "unavailable"
    result = ReadinessResponse(status="degraded" if failed_dependency else "ready", checks=checks)
    monkeypatch.setattr("app.main.check_dependencies", AsyncMock(return_value=result))
    response = TestClient(create_app()).get("/ready")
    assert response.status_code == (503 if failed_dependency else 200)
    assert response.json() == result.model_dump()
    assert response.headers["cache-control"] == "no-store"


def test_business_routes_are_absent() -> None:
    client = TestClient(create_app())
    assert client.get("/cases").status_code == 404
    assert client.post("/auth/login").status_code == 404
