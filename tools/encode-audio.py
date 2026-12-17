#!/usr/bin/env python3
"""Encode MP3 audio files as base64 text (.mp3.b64) for this repo.

Why: the game audio is stored as base64 text so every file in the repo is
plain UTF-8 text. The game (js/core/audio.js) fetches the .b64 file,
decodes it back to the exact MP3 bytes in the browser, and plays it.

Usage:
    # one file -> assets/audio/voice/my-line.mp3.b64 (next to the mp3)
    python3 tools/encode-audio.py assets/audio/voice/my-line.mp3

    # several files / whole folders (recursive)
    python3 tools/encode-audio.py assets/audio/voice assets/audio/music

    # also delete the source .mp3 after encoding (repo keeps only .b64)
    python3 tools/encode-audio.py --remove-source path/to/file.mp3

Lines are wrapped at 76 characters, matching the existing .b64 files.
Decoding check:  base64 -d file.mp3.b64 > file.mp3   (byte-identical)
"""

import argparse
import base64
import sys
from pathlib import Path

WRAP = 76


def encode_file(mp3_path: Path) -> Path:
    data = mp3_path.read_bytes()
    encoded = base64.b64encode(data).decode("ascii")
    lines = [encoded[i : i + WRAP] for i in range(0, len(encoded), WRAP)]
    out_path = mp3_path.with_name(mp3_path.name + ".b64")
    out_path.write_text("\n".join(lines) + "\n", encoding="ascii")
    return out_path


def collect(paths):
    files = []
    for raw in paths:
        p = Path(raw)
        if p.is_dir():
            files.extend(sorted(p.rglob("*.mp3")))
        elif p.is_file():
            files.append(p)
        else:
            print(f"skip (not found): {raw}", file=sys.stderr)
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("paths", nargs="+", help="MP3 files or folders")
    parser.add_argument(
        "--remove-source",
        action="store_true",
        help="delete each .mp3 after encoding it",
    )
    args = parser.parse_args()

    files = collect(args.paths)
    if not files:
        print("no .mp3 files found", file=sys.stderr)
        return 1
    for mp3 in files:
        out = encode_file(mp3)
        print(f"{mp3} -> {out} ({mp3.stat().st_size} -> {out.stat().st_size} bytes)")
        if args.remove_source:
            mp3.unlink()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
