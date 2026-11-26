#!/usr/bin/env bash
# Compila SDL3_r3d (librería + ejemplos, sin modificar) a WebAssembly con el port SDL3 de Emscripten.
set -euo pipefail
REPO=https://github.com/tanodev0/SDL3_r3d
COMMIT=9bcb64258b980dcedd257ce0fd25d128b29a9043
EXAMPLES="${EXAMPLES:-solarsystem meshes plot cubes custommesh showaxes}"
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../../public/demos/sdl3-r3d"
WORK="$(mktemp -d)"
git clone -q "$REPO" "$WORK/src" && git -C "$WORK/src" checkout -q "$COMMIT"
S="$WORK/src"
mkdir -p "$OUT"
for ex in $EXAMPLES; do
  echo "· $ex"
  emcc "$S/examples/$ex.c" "$S"/src/*.c -I"$S/include" -O2 --use-port=sdl3 \
    -sALLOW_MEMORY_GROWTH -sMODULARIZE -sEXPORT_ES6 -sEXPORT_NAME=createExample -sENVIRONMENT=web \
    -o "$OUT/$ex.js"
done
rm -rf "$WORK"
