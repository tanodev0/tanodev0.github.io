// Compiles and runs Java 17 in the browser with CheerpJ (a JVM built for WebAssembly), inside
// a classic worker so that an infinite loop can be killed by terminating the worker.
// The runtime comes from the CheerpJ CDN (free for non-commercial use); javac runs in it too.
// CheerpJ sends System.out/System.err to console.log: we capture those chunks and forward them.
// Page → worker: {type:"warm"} | {type:"compile", id, source, dir} | {type:"run", id, dir, from}
// Worker → page: "progress", "ready", "error", "compiled" {id, code, text}, "out" {id, text},
//   "done" {id, code} when the program ends.
let sink = null;
const capture = (...a) => { if (sink) sink(a.map(String).join(" ")); };
for (const k of ["log", "error", "info", "warn"]) console[k] = capture;

let loading = null;
function load() {
  if (loading) return loading;
  loading = (async () => {
    postMessage({ type: "progress", phase: "init", done: 0, total: 1 });
    importScripts("https://cjrtnc.leaningtech.com/5.0/loader.js");
    await cheerpjInit({ version: 17, status: "none" });
    postMessage({ type: "ready" });
  })();
  loading.catch((e) => { loading = null; postMessage({ type: "error", message: String(e && e.message || e) }); });
  return loading;
}

onmessage = async ({ data }) => {
  if (data.type === "warm") return load().catch(() => {});
  try {
    await load();
    if (data.type === "compile") {
      let text = "";
      sink = (s) => { text += s; };
      (self.cheerpOSAddStringFile || self.cheerpjAddStringFile)("/str/Main.java", data.source);
      const code = await cheerpjRunMain("com.sun.tools.javac.Main", "/files/", "/str/Main.java", "-d", data.dir, "-Xlint:none", "-nowarn");
      sink = null;
      postMessage({ type: "compiled", id: data.id, code, text });
    } else if (data.type === "run") {
      sink = (s) => postMessage({ type: "out", id: data.id, text: s });
      const code = await cheerpjRunMain("Main", data.dir, String(data.from || 0));
      sink = null;
      postMessage({ type: "done", id: data.id, code });
    }
  } catch (e) {
    sink = null;
    postMessage({ type: data.type === "compile" ? "compiled" : "done", id: data.id, code: -1, fatal: true, text: String(e && e.message || e) });
  }
};
