from pathlib import Path

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=ROOT / ".env", extra="ignore")

    product_name: str = Field(default="Verdicta", min_length=1, max_length=80)
    database_url: SecretStr = SecretStr("postgresql://localhost/verdicta")
    redis_url: SecretStr = SecretStr("redis://localhost:6379/0")
