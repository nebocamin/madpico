#!/usr/bin/env python3
"""Build the clean firmware image used by web/index.html and copy it there."""

import argparse
import pathlib
import shutil
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
MAGIC = b"MADPCFG1"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--skip-build", action="store_true")
    parser.add_argument("--pio", default=shutil.which("pio") or "pio")
    args = parser.parse_args()

    if not args.skip_build:
        subprocess.run([args.pio, "run", "-e", "pico2w-web"], cwd=ROOT, check=True)

    source = ROOT / ".pio/build/pico2w-web/firmware.uf2"
    if not source.exists():
        raise SystemExit(f"missing {source}")

    image = source.read_bytes()
    if image.count(MAGIC) != 1:
        raise SystemExit("expected exactly one web config block in firmware.uf2")
    offset = image.find(MAGIC)
    block = image[offset // 512 * 512:offset // 512 * 512 + 512]
    crc = int.from_bytes(block[32 + 12:32 + 16], "little")
    if crc != 0:
        raise SystemExit("web config CRC is not zero - this image is not a clean template")

    target = ROOT / "web/firmware.uf2"
    shutil.copyfile(source, target)
    print(f"copied {len(image)} bytes to {target}")
    print("serve with: python3 -m http.server --directory web --bind 127.0.0.1 8000")


if __name__ == "__main__":
    main()
