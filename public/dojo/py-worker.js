// Runs Python submissions in Pyodide (CPython built for WebAssembly), inside a worker.
// The runtime is served from ./pyodide/ (copied from npm by the site that hosts the course).
// Page → worker: {type:"warm"} | {type:"run", id, prelude, ex, code, from}
// Worker → page: "progress", "ready", "error", then per run: "start" {id, idx, secs, name}
//   before each test (the page runs the watchdog and kills this worker if a test overruns,
//   then starts a new one at the next test), "test" {id, r}, and "done" {id, compile?}.
import { runPython } from "./py-core.js";

const DIR = new URL("./pyodide/", self.location.href).href;
let py = null, loading = null;

function load() {
  if (loading) return loading;
  loading = (async () => {
    postMessage({ type: "progress", phase: "init", done: 0, total: 1 });
    const { loadPyodide } = await import(DIR + "pyodide.mjs");
    py = await loadPyodide({ indexURL: DIR });
    postMessage({ type: "ready" });
  })();
  loading.catch((e) => { loading = null; postMessage({ type: "error", message: String(e && e.message || e) }); });
  return loading;
}

onmessage = async ({ data }) => {
  if (data.type === "warm") return load().catch(() => {});
  if (data.type !== "run") return;
  try {
    await load();
    const compile = await runPython(py, data, postMessage);
    postMessage({ type: "done", id: data.id, compile });
  } catch (e) {
    postMessage({ type: "done", id: data.id, fatal: true, compile: String(e && e.message || e) });
  }
};
