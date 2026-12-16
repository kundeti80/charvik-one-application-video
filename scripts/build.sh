#!/usr/bin/env bash
# Full rebuild: brand theme -> portrait layout -> score -> frames -> encodes.
# Requires: python3 (numpy, scipy), node + playwright (Chromium), ffmpeg, Inter fonts.
set -euo pipefail
cd "$(dirname "$0")/.."
(cd composition && python3 theme.py && python3 mkv.py)   # film.html -> film_b.html -> film_bv.html
(cd audio && python3 music.py)                            # -> audio/music.wav
node scripts/render.js composition/film_b.html  1920 1080 build/fr_h &
node scripts/render.js composition/film_bv.html 1080 1920 build/fr_v &
wait
scripts/encode.sh
