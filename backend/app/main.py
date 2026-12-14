from fastapi import FastAPI, Response

from app.config import Settings
from app.health import HealthResponse, ReadinessResponse, check_dependencies


def create_app(settings: Settings | None = None) -> FastAPI:
    config = settings or Settings()
    app = FastAPI(title=config.product_name, version="0.1.0")

    @app.get("/health", response_model=HealthResponse)
    async def health() -> HealthResponse:
        return HealthResponse(product_name=config.product_name)

    @app.get("/ready", response_model=ReadinessResponse)
    async def ready(response: Response) -> ReadinessResponse:
        result = await check_dependencies(config)
        response.status_code = 200 if result.status == "ready" else 503
        response.headers["Cache-Control"] = "no-store"
        return result

    return app


app = create_app()
