// Copies the runtimes Code Dojo runs exercises with into public/dojo/. They are not committed:
//  - clang (LLVM built for WebAssembly, npm @yowasp/clang, ≈27 MB gzipped) → public/dojo/clang/ : C and C++
//  - Pyodide (CPython for WebAssembly, npm pyodide, ≈13 MB)                → public/dojo/pyodide/ : Python
// Java runs on CheerpJ, which the course's worker loads from its CDN.
// This runs before `vite` and `vite build`.
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, copyFileSync, readdirSync } from "node:fs";
import { createGzip, constants } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { join } from "node:path";

const nm = (pkg) => new URL(`../node_modules/${pkg}/`, import.meta.url).pathname;
const dojo = new URL("../public/dojo/", import.meta.url).pathname;

// ---- clang
{
  const pkgDir = nm("@yowasp/clang");
  const { version } = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  const gen = join(pkgDir, "gen"), out = join(dojo, "clang");
  const manifestPath = join(out, "manifest.json");
  if (existsSync(manifestPath) && JSON.parse(readFileSync(manifestPath, "utf8")).version === version) {
    console.log(`dojo: clang ${version} ya está en public/dojo/clang`);
  } else {
    mkdirSync(out, { recursive: true });
    copyFileSync(join(gen, "bundle.js"), join(out, "bundle.js"));
    const files = {};
    for (const name of readdirSync(gen).filter((f) => f.endsWith(".wasm") || f.endsWith(".tar"))) {
      const gz = `${name}.gz`;
      await pipeline(createReadStream(join(gen, name)), createGzip({ level: constants.Z_BEST_COMPRESSION }), createWriteStream(join(out, gz)));
      files[name] = { gz, size: statSync(join(gen, name)).size, gzSize: statSync(join(out, gz)).size };
    }
    writeFileSync(manifestPath, JSON.stringify({ version, files }, null, 1));
    const mb = Object.values(files).reduce((a, f) => a + f.gzSize, 0) / 1048576;
    console.log(`dojo: clang ${version} → public/dojo/clang (${mb.toFixed(1)} MB comprimido)`);
  }
}

// ---- Pyodide
{
  const pkgDir = nm("pyodide"), out = join(dojo, "pyodide");
  const { version } = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  const stamp = join(out, "VERSION");
  if (existsSync(stamp) && readFileSync(stamp, "utf8") === version) {
    console.log(`dojo: pyodide ${version} ya está en public/dojo/pyodide`);
  } else {
    mkdirSync(out, { recursive: true });
    for (const f of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) copyFileSync(join(pkgDir, f), join(out, f));
    writeFileSync(stamp, version);
    console.log(`dojo: pyodide ${version} → public/dojo/pyodide`);
  }
}
