#!/usr/bin/env bash
# Copia los módulos reales de Musamy a la demo y regenera los .mid de ejemplo.
# Uso: demos-src/musamy/sync.sh [ruta/al/repo/Musamy]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="${1:-$HERE/../../../PianoRollTanodev}"
OUT="$HERE/../../public/demos/musamy"
mkdir -p "$OUT/py" "$OUT/midi"
for f in piano_roll.py roll.py editor.py engine.py gm.py keyboard.py live.py midi_parser.py importer.py; do
  cp "$SRC/$f" "$OUT/py/$f"
done
PY="$SRC/.venv/bin/python"; [ -x "$PY" ] || PY=python3
"$PY" -I "$HERE/make_midis.py" "$OUT/midi"
echo "ok: $(ls "$OUT/py" | wc -l | tr -d ' ') módulos, $(ls "$OUT/midi" | wc -l | tr -d ' ') midis"
