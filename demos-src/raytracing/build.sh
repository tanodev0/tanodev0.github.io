#!/usr/bin/env bash
# Compila RayTracing-With-C (main.c sin modificar) a WebAssembly.
set -euo pipefail
REPO=https://github.com/tanodev0/RayTracing-With-C
COMMIT=63a19e6964ca9f5a3e4ca340f98b07152ce9d470
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../../public/demos/raytracing"
WORK="$(mktemp -d)"
git clone -q "$REPO" "$WORK/src" && git -C "$WORK/src" checkout -q "$COMMIT"
emcc "$WORK/src/main.c" -O2 -sUSE_SDL=2 -sASYNCIFY -sALLOW_MEMORY_GROWTH \
  -sMODULARIZE -sEXPORT_ES6 -sEXPORT_NAME=createRaytracing -sENVIRONMENT=web \
  -o "$OUT/raytracing.js"
rm -rf "$WORK"
