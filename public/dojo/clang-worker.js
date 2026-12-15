// Loads clang (LLVM built for WebAssembly, from @yowasp/clang) once and compiles
// submissions. The toolchain is served gzipped from ./clang/ (manifest.json lists the
// files); fetch is redirected there and the bytes are kept in Cache Storage, so the
// ~27 MB download happens only the first time.
import { buildSource, compile } from "./runner-core.js";

const DIR = new URL("./clang/", self.location.href);
let runClang = null, loading = null;

async function gzBytes(name, file, version, onChunk) {
  const url = new URL(file.gz, DIR).href;
  let cache = null;
  try {
    cache = await caches.open(`c-course-clang-${version}`);
    const hit = await cache.match(url);
    if (hit) { const b = new Uint8Array(await hit.arrayBuffer()); onChunk(b.length); return b; }
  } catch { cache = null; } // no Cache Storage (http, private mode…): plain download
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`${resp.status} ${url}`);
  const reader = resp.body.getReader(), parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); size += value.length; onChunk(value.length);
  }
  const bytes = new Uint8Array(size);
  let o = 0; for (const p of parts) { bytes.set(p, o); o += p.length; }
  if (cache) cache.put(url, new Response(bytes)).catch(() => {});
  return bytes;
}

function load() {
  if (loading) return loading;
  loading = (async () => {
    const manifest = await (await fetch(new URL("manifest.json", DIR))).json();
    const total = Object.values(manifest.files).reduce((a, f) => a + f.gzSize, 0);
    let done = 0;
    const tick = (n) => { done += n; postMessage({ type: "progress", phase: "download", done, total }); };
    // old toolchain versions: drop them
    caches.keys().then((ks) => ks.filter((k) => k.startsWith("c-course-clang-") && k !== `c-course-clang-${manifest.version}`)
      .forEach((k) => caches.delete(k))).catch(() => {});
    const blobs = Object.fromEntries(await Promise.all(Object.entries(manifest.files)
      .map(async ([name, f]) => [name, await gzBytes(name, f, manifest.version, tick)])));

    const realFetch = self.fetch.bind(self);
    self.fetch = async (input, init) => {
      const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url, self.location.href);
      const name = url.pathname.split("/").pop();
      if (!url.href.startsWith(DIR.href) || !blobs[name]) return realFetch(input, init);
      const b = blobs[name];
      const gz = b[0] === 0x1f && b[1] === 0x8b;   // a server may already have decoded it
      const body = gz ? new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip")) : b;
      return new Response(body, { headers: { "content-type": name.endsWith(".wasm") ? "application/wasm" : "application/octet-stream" } });
    };
    postMessage({ type: "progress", phase: "init", done: total, total });
    ({ runClang } = await import(new URL("bundle.js", DIR).href));
    await runClang(null, {}, { fetchProgress: () => {} });   // compile the toolchain's own wasm
    postMessage({ type: "ready" });
  })();
  loading.catch((e) => { loading = null; postMessage({ type: "error", message: String(e && e.message || e) }); });
  return loading;
}

onmessage = async ({ data }) => {
  if (data.type === "warm") return load().catch(() => {});
  if (data.type === "compile") {
    try {
      await load();
      const r = await compile(runClang, buildSource(data.prelude, data.ex, data.code, data.lang), data.lang);
      postMessage({ type: "compiled", id: data.id, ...r }, r.wasm ? [r.wasm.buffer] : []);
    } catch (e) {
      postMessage({ type: "compiled", id: data.id, ok: false, fatal: true, compiler: String(e && e.message || e) });
    }
  }
};
