// Copies the clang toolchain (LLVM built for WebAssembly, npm @yowasp/clang) into
// public/c-course/clang/, gzipped: the course compiles C in the browser with it.
// It is not committed (≈27 MB); this runs before `vite` and `vite build`.
import { createReadStream, createWriteStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync, copyFileSync, readdirSync } from "node:fs";
import { createGzip, constants } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { join } from "node:path";

const pkgDir = new URL("../node_modules/@yowasp/clang/", import.meta.url).pathname;
const { version } = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
const gen = join(pkgDir, "gen");
const out = new URL("../public/c-course/clang/", import.meta.url).pathname;
const manifestPath = join(out, "manifest.json");

if (existsSync(manifestPath) && JSON.parse(readFileSync(manifestPath, "utf8")).version === version) {
  console.log(`c-course: clang ${version} ya está en public/c-course/clang`);
  process.exit(0);
}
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
console.log(`c-course: clang ${version} → public/c-course/clang (${mb.toFixed(1)} MB comprimido)`);
