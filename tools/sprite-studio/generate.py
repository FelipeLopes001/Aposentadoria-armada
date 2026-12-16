#!/usr/bin/env python3
"""Deterministic SpriteKiln pipeline wrapper for Aposentadoria Armada.

This tool is deliberately outside the browser game runtime. It validates a
declarative character/prop spec, renders a pose contact sheet, then exports the
animation atlas and metadata through the pinned SpriteKiln CLI.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def run(command: list[str]) -> None:
    print("+", " ".join(command), flush=True)
    subprocess.run(command, check=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("spec", type=Path, help="Path to a SpriteKiln YAML spec")
    parser.add_argument("--dirs", default="all", help="Directions to render (default: all)")
    parser.add_argument("--skip-pose", action="store_true", help="Skip the still-pose contact sheet")
    args = parser.parse_args()

    executable = shutil.which("spritekiln")
    if executable is None:
        print("SpriteKiln CLI not found. Install requirements-sprites.txt first.", file=sys.stderr)
        return 2

    spec = args.spec.resolve()
    if not spec.is_file():
        print(f"Sprite spec not found: {spec}", file=sys.stderr)
        return 2
    if spec.suffix.lower() not in {".yaml", ".yml"}:
        print("Sprite spec must be a .yaml or .yml file.", file=sys.stderr)
        return 2

    run([executable, "validate", str(spec)])
    if not args.skip_pose:
        run([executable, "pose", str(spec), "--dirs", args.dirs])
    run([executable, "render", str(spec), "--export"])

    output_root = spec.parent / "out"
    if not output_root.exists():
        print(f"Renderer completed but expected output folder is missing: {output_root}", file=sys.stderr)
        return 1

    pngs = sorted(output_root.rglob("*.png"))
    jsons = sorted(output_root.rglob("*.json"))
    if not pngs or not jsons:
        print("Renderer did not produce both PNG artwork and JSON animation metadata.", file=sys.stderr)
        return 1

    print(f"Validated output: {len(pngs)} PNG file(s), {len(jsons)} JSON file(s)")
    for path in pngs + jsons:
        print(path.relative_to(spec.parent))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
