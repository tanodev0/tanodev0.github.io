#!/usr/bin/env bash
# Compila tanodev0/JavaCompiler a un jar de Java 8 (CheerpJ ejecuta bytecode Java 8/11).
# Uso: demos-src/javacompiler/build.sh [ruta-al-repo-JavaCompiler]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../../public/demos/javacompiler"
SRC="${1:-}"
if [ -z "$SRC" ]; then
  SRC="$(mktemp -d)/JavaCompiler"
  git clone -q --depth 1 https://github.com/tanodev0/JavaCompiler "$SRC"
fi
TMP="$(mktemp -d)"
javac --release 8 -nowarn -d "$TMP/classes" "$SRC"/src/compilerlib/*.java "$SRC"/src/main/*.java
printf 'Main-Class: main.Compiler\n' > "$TMP/manifest.txt"
jar cfm "$OUT/ahm.jar" "$TMP/manifest.txt" -C "$TMP/classes" .
echo "ok: $OUT/ahm.jar"
