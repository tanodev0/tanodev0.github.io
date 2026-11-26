#!/usr/bin/env node
// Extrae del script real de sprout (bash) todo lo que la demo necesita:
// versión, lenguajes, alias, texto de ayuda, README, .gitignore y las
// plantillas de cada lenguaje (nombre de fichero + contenido + comando de ejecución).
//
// Uso: node demos-src/sprout/extract.mjs <ruta/al/script/sprout> [salida.json]
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const [scriptPath, outArg] = process.argv.slice(2);
if (!scriptPath) {
  console.error("Uso: node extract.mjs <ruta/al/script/sprout> [salida.json]");
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
const outPath = outArg ?? resolve(here, "../../public/demos/sprout/templates.json");
const lines = readFileSync(scriptPath, "utf8").split("\n");
const src = lines.join("\n");

const must = (re, what) => {
  const m = src.match(re);
  if (!m) throw new Error(`No encuentro ${what} en el script`);
  return m;
};

const version = must(/^SPROUT_VERSION="([^"]+)"/m, "SPROUT_VERSION")[1];
const repo = must(/^SPROUT_REPO="([^"]+)"/m, "SPROUT_REPO")[1];
const langs = must(/^SUPPORTED_LANGS="([^"]+)"/m, "SUPPORTED_LANGS")[1].split(/\s+/);
const usage = must(/^usage\(\) \{\n  cat <<EOF\n([\s\S]*?)\nEOF\n\}/m, "usage()")[1];
const readme = must(/cat > "\$dir\/README\.md" <<EOF\n([\s\S]*?)\nEOF\n/, "la plantilla README")[1];

// Lee una heredoc que empieza en la línea i ("cat > ... <<EOF").
function heredoc(i) {
  const body = [];
  let j = i + 1;
  while (lines[j] !== "EOF") body.push(lines[j++]);
  return { body: body.join("\n") + "\n", end: j };
}

// Alias: primer `case "$lang" in` dentro de generate_template.
const genStart = lines.findIndex((l) => l.startsWith("generate_template() {"));
if (genStart < 0) throw new Error("No encuentro generate_template()");
const aliases = {};
let i = genStart;
while (!lines[i].includes('case "$lang" in')) i++;
for (i++; !lines[i].trim().startsWith("esac"); i++) {
  const m = lines[i].match(/^\s+([^)]+)\)\s+lang="([^"]+)"/);
  if (m) for (const a of m[1].split("|")) aliases[a] = m[2];
}

// Plantillas: segundo `case "$lang" in`, ramas con sangría de 4 espacios.
while (!lines[i].includes('case "$lang" in')) i++;
const templates = {};
let current = null;
for (i++; i < lines.length; i++) {
  const line = lines[i];
  if (/^  esac/.test(line)) break;
  const branch = line.match(/^    ([a-z0-9]+)\)$/);
  if (branch) {
    current = { files: [], dirs: [], run: "" };
    templates[branch[1]] = current;
    continue;
  }
  if (!current) continue;
  const cat = line.match(/^\s+cat > "\$dir\/([^"]+)" <<('EOF'|EOF)$/);
  if (cat) {
    const { body, end } = heredoc(i);
    current.files.push({ path: cat[1], content: body, expand: cat[2] === "EOF" });
    i = end;
    continue;
  }
  const mk = line.match(/^\s+mkdir -p "\$dir\/([^"]+)"/);
  if (mk) current.dirs.push(mk[1]);
  const run = line.match(/^\s+run_hint="(.*)"$/);
  if (run) current.run = run[1];
}

// .gitignore: bloque base + bloque por familia.
const gitBase = must(/printf '(# OS[^']*)'/, "el .gitignore base")[1];
const families = {};
for (const m of src.matchAll(/^\s+(\w+)\)\s+printf '(\\n# [^']*)' ;;/gm)) families[m[1]] = m[2];
const familyOf = {};
const famCase = must(/case "\$lang" in\n((?:\s+[^\n]+family="\w+" ;;\n)+)/, "las familias del .gitignore")[1];
for (const m of famCase.matchAll(/^\s+([^)]+)\) family="(\w+)"/gm)) for (const a of m[1].split("|")) familyOf[a] = m[2];
const unescape = (s) => s.replace(/\\n/g, "\n");

const missing = langs.filter((l) => !templates[l]);
if (missing.length) throw new Error("Lenguajes sin plantilla: " + missing.join(", "));

const data = {
  source: "https://github.com/tanodev0/sprout/blob/main/sprout",
  version, repo, langs, aliases, usage, readme,
  gitignore: { base: unescape(gitBase), families: Object.fromEntries(Object.entries(families).map(([k, v]) => [k, unescape(v)])), familyOf },
  templates,
};
writeFileSync(outPath, JSON.stringify(data));
console.log(`ok: ${Object.keys(templates).length} plantillas, ${Object.keys(aliases).length} alias → ${outPath}`);
