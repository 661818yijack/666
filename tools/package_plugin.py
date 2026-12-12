"""Build the portable 666 plugin ZIP from an explicit allowlist."""
import sys
from pathlib import Path
from zipfile import ZipFile, ZipInfo

PLUGIN = Path(__file__).resolve().parents[1] / "plugin"
FILES = (
    "plugin.json",
    "skills/666-first-principles/SKILL.md",
    "skills/666-first-principles/schemas/preflight.schema.json",
    "skills/666-first-principles/scripts/preflight.mjs",
)


def build(root, output):
    entries = {}
    for name in FILES:
        path = root / name
        if path.resolve(strict=True) != root.resolve() / name or not path.is_file():
            raise ValueError(f"Expected regular plugin file: {name}")
        entries[name] = path.read_bytes()
    # Fixed timestamps, modes and entry order keep the ZIP reproducible.
    with ZipFile(output, "x") as archive:
        for name, data in entries.items():
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python3 tools/package_plugin.py NEW_OUTPUT.zip")
    build(PLUGIN, sys.argv[1])
