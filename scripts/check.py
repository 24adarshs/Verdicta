"""Run the same M0 checks locally and in CI. Stop on the first failed check."""

import argparse
import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PYTHON = (
    ROOT
    / "backend"
    / ".venv"
    / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
)


def run(args: list[str], *, cwd: Path = ROOT) -> None:
    executable = shutil.which(args[0]) or args[0]
    print(f"\nRunning: {' '.join(args)}", flush=True)
    subprocess.run([executable, *args[1:]], cwd=cwd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--stack", action="store_true", help="Run real dependency and browser tests"
    )
    options = parser.parse_args()
    if options.stack:
        os.environ["RUN_INTEGRATION"] = "1"
        os.environ["EXPECT_READY"] = "1"
        run([str(PYTHON), "-m", "pytest", "-m", "integration"], cwd=ROOT / "backend")
        run(["npm", "run", "test:e2e"])
    else:
        run([str(PYTHON), "-m", "ruff", "check", "backend", "scripts"])
        run([str(PYTHON), "-m", "ruff", "format", "--check", "backend", "scripts"])
        run(
            [str(PYTHON), "-m", "pytest", "-m", "not integration"], cwd=ROOT / "backend"
        )
        for command in ["lint", "typecheck", "test", "build"]:
            run(["npm", "run", command])
        # --quiet validates interpolation without exposing the expanded password.
        run(["docker", "compose", "config", "--quiet"])
    print("\nRequested M0 checks passed.")


if __name__ == "__main__":
    main()
