"""Create local configuration without overwriting existing values or printing secrets."""

import secrets
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    template = (ROOT / ".env.example").read_text(encoding="utf-8")
    content = template.replace(
        "replace-with-generated-local-password", secrets.token_hex(32)
    )
    try:
        with (ROOT / ".env").open("x", encoding="utf-8", newline="\n") as stream:
            stream.write(content)
    except FileExistsError:
        print("Existing .env preserved. No values changed.")
    else:
        print("Created ignored .env with a unique local database password.")


if __name__ == "__main__":
    main()
