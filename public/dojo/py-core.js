// Runs one Python submission on an already loaded Pyodide. Shared by the browser worker
// (py-worker.js) and web/verify.mjs (Node). post(msg) sends {type:"start"|"test"} to the page.
import { parseProtocol } from "./runner-core.js";

export async function runPython(py, data, post) {
  const { id } = data;
  const parser = parseProtocol((r) => post({ type: "test", id, r }));
  const out = { write: (s) => { parser.feed(String(s)); return String(s).length; }, flush: () => {} };
  const onStart = (idx, secs, name) => post({ type: "start", id, idx, secs, name });
  py.globals.set("__run", { prelude: data.prelude, header: data.ex.header || "", code: data.code, helpers: data.ex.helpers || "",
    tests: data.ex.tests || "", from: data.from || 0, out, onStart });
  try {
    await py.runPythonAsync(`
__p = __run.to_py()
ns = {"__name__": "__main__"}
exec(compile(__p["prelude"], "prelude.py", "exec"), ns)
ns["__t_main"](__p["header"], __p["code"], __p["helpers"], __p["tests"], int(__p["from"]), __run.onStart, False, __run.out)
`);
  } finally {
    py.globals.delete("__run");
  }
  parser.end();
  return parser.compileError;
}
