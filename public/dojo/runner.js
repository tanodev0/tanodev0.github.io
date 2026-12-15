// In-browser replacement for POST /api/run. run(ex, code, preludes, lang) resolves to the same
// shape as server.py run_code(). Each language has its own engine, always in a worker:
//   c, cpp → clang compiled to WebAssembly (clang-worker.js), one fresh wasm instance per test
//   py     → Pyodide (py-worker.js)
//   java   → CheerpJ's JVM and javac (java-worker.js)
// A watchdog on the page kills a worker whose test overruns its time limit and goes on from the
// next test, so an infinite loop only fails that one test.
window.CRunner = (() => {
  const ENGINE = { c: "clang", cpp: "clang", py: "py", java: "java" };
  const FILE = { clang: "clang-worker.js", py: "py-worker.js", java: "java-worker.js" };
  const E = {};   // engine name → { w, ready, progress }
  let nextId = 0;
  const listeners = new Set();
  const lastProgress = {};
  const emit = (name, p) => { lastProgress[name] = p; listeners.forEach((fn) => fn(p, name)); };

  function worker(name) {
    const e = E[name] || (E[name] = { w: null, ready: false, routes: new Map() });
    if (e.w) return e;
    e.w = new Worker(FILE[name], name === "java" ? undefined : { type: "module" });
    e.ready = false;
    e.w.onmessage = ({ data }) => {
      if (data.type === "progress") emit(name, { phase: data.phase, done: data.done, total: data.total });
      else if (data.type === "ready") { e.ready = true; emit(name, { phase: "ready", done: 1, total: 1 }); }
      else if (data.type === "error") { emit(name, { phase: "error", message: data.message }); kill(name, data.message); }
      else { const f = e.routes.get(data.id); if (f) f(data); }
    };
    e.w.onerror = (ev) => { emit(name, { phase: "error", message: ev.message || "worker error" }); kill(name, ev.message || "worker error"); };
    e.w.postMessage({ type: "warm" });
    return e;
  }
  function kill(name, message) {   // stop the worker; every run waiting on it gets `message` as a fatal error
    const e = E[name];
    if (!e) return;
    e.w && e.w.terminate();
    e.w = null; e.ready = false;
    for (const [id, f] of [...e.routes]) { e.routes.delete(id); f({ id, type: "fatal", message: message || "stopped" }); }
  }
  /** Resolves once the engine is loaded; the clock of a run only starts after that. */
  function whenReady(name) {
    const e = worker(name);
    return new Promise((res) => { const t = () => (e.ready || !e.w ? res() : setTimeout(t, 100)); t(); });
  }

  const GLOBAL_LIMIT = 60000, COMPILE_LIMIT = 30000;

  // ---- C and C++ ----
  async function compileClang(prelude, ex, code, lang) {
    await whenReady("clang");
    const e = worker("clang"), id = ++nextId;
    return new Promise((resolve) => {
      const timer = setTimeout(() => kill("clang", "Compilation timed out (30s) / La compilación superó 30 s"), COMPILE_LIMIT);
      e.routes.set(id, (d) => { clearTimeout(timer); e.routes.delete(id); resolve(d.type === "fatal" ? { fatal: true, compiler: d.message } : d); });
      e.w.postMessage({ type: "compile", id, prelude, ex: { header: ex.header, helpers: ex.helpers, tests: ex.tests }, code, lang });
    });
  }
  function runWasmTests(wasm) {
    return new Promise((resolve) => {
      const tests = [];
      let stderr = "", w = null, timer = null;
      const t0 = performance.now();
      const finish = () => { clearTimeout(timer); w && w.terminate(); resolve({ tests, stderr }); };
      const start = (from) => {
        w = new Worker("run-worker.js", { type: "module" });
        w.onmessage = ({ data }) => {
          if (data.type === "start") {
            clearTimeout(timer);
            const left = GLOBAL_LIMIT - (performance.now() - t0);
            const limit = Math.min(data.secs * 1000 + 750, Math.max(left, 0));
            timer = setTimeout(() => {   // too slow or an infinite loop: kill and go on
              w.terminate();
              tests.push({ name: data.name, status: "timeout", ms: Math.round(limit), details: [], output: "", stderr: "" });
              if (performance.now() - t0 >= GLOBAL_LIMIT) { stderr += "Global time limit exceeded (60s).\n"; return finish(); }
              start(data.idx + 1);
            }, limit);
          } else if (data.type === "test") {
            clearTimeout(timer);
            const r = data.r;
            if (r.end) { if (r.crash) stderr += r.crash + "\n"; return finish(); }
            if (r.stderr) stderr += `[${r.name}]\n${r.stderr}`;
            tests.push(r);
          }
        };
        w.onerror = (ev) => { ev.preventDefault(); stderr += (ev.message || "runner error") + "\n"; finish(); };
        w.postMessage({ wasm: wasm.slice(), from });
      };
      start(0);
    });
  }
  async function runClang(ex, code, prelude, lang) {
    const c = await compileClang(prelude, ex, code, lang);
    if (c.fatal) return { error: c.compiler };
    if (!c.ok) return { ok: false, stage: "compile", compiler: c.compiler };
    const { tests, stderr } = await runWasmTests(c.wasm);
    return { warnings: c.warnings, tests, stderr };
  }

  // ---- shared: a worker that prints the text protocol (Python, Java) ----
  /**
   * start(from, id, parser) sends the "run" message. The worker's "start"/protocol lines come back through
   * the parser; this loop applies the watchdog and restarts the worker after a timeout.
   */
  async function streamTests(name, begin) {
    const tests = [];
    let stderr = "", from = 0;
    const t0 = performance.now();
    for (;;) {
      await whenReady(name);
      const e = worker(name), id = ++nextId;
      let timer = null, current = null;
      const out = await new Promise((resolve) => {
        const left = GLOBAL_LIMIT - (performance.now() - t0);
        if (left <= 0) { stderr += "Global time limit exceeded (60s).\n"; return resolve({ stop: true }); }
        const arm = (secs, test) => {
          clearTimeout(timer); current = test;
          timer = setTimeout(() => {
            tests.push({ name: test.name, status: "timeout", ms: Math.round(secs * 1000 + 750), details: [], output: "", stderr: "" });
            resolve({ next: test.idx + 1 }); kill(name, null);
          }, Math.min(secs * 1000 + 750, left));
        };
        begin({
          e, id, from,
          onTest: (r) => { clearTimeout(timer); current = null; tests.push(r); },
          onStart: (secs, test) => arm(secs, test),
          onDone: (extra) => { clearTimeout(timer); e.routes.delete(id); resolve({ done: true, ...extra }); },
          onFatal: (message) => { clearTimeout(timer); resolve({ fatal: true, message }); },
        });
      });
      clearTimeout(timer);
      if (out.next !== undefined) { from = out.next; continue; }
      return { tests, stderr: tests.map((t) => (t.stderr ? `[${t.name}]\n${t.stderr}\n` : "")).join("") + stderr, ...out };
    }
  }

  async function runPy(ex, code, prelude) {
    const r = await streamTests("py", ({ e, id, from, onTest, onStart, onDone, onFatal }) => {
      e.routes.set(id, (d) => {
        if (d.type === "fatal") onFatal(d.message);
        else if (d.type === "start") onStart(d.secs, { idx: d.idx, name: d.name });
        else if (d.type === "test") onTest(d.r);
        else if (d.type === "done") d.fatal ? onFatal(d.compile) : onDone({ compile: d.compile });
      });
      e.w.postMessage({ type: "run", id, prelude, ex: { header: ex.header, helpers: ex.helpers, tests: ex.tests }, code, from });
    });
    if (r.fatal) return { error: r.message };
    if (r.compile) return { ok: false, stage: "compile", compiler: r.compile };
    return { warnings: "", tests: r.tests, stderr: r.stderr };
  }

  async function runJava(ex, code, prelude, Core) {
    await whenReady("java");
    const source = Core.buildJavaSource(prelude, ex, code), dir = `/files/r${++nextId}/`;
    const userLines = code.split("\n").length;
    const e = worker("java");
    const comp = await new Promise((resolve) => {
      const id = ++nextId;
      const timer = setTimeout(() => kill("java", "Compilation timed out (30s) / La compilación superó 30 s"), COMPILE_LIMIT);
      e.routes.set(id, (d) => { clearTimeout(timer); e.routes.delete(id); resolve(d.type === "fatal" ? { fatal: true, text: d.message } : d); });
      e.w.postMessage({ type: "compile", id, source, dir });
    });
    if (comp.fatal) return { error: comp.text };
    if (comp.code !== 0) return { ok: false, stage: "compile", compiler: Core.javaDiag(comp.text, userLines) };
    const r = await streamTests("java", ({ e, id, from, onTest, onStart, onDone, onFatal }) => {
      const parser = Core.parseProtocol(onTest, (s) => onStart(s.secs, { idx: s.idx, name: s.name }));
      e.routes.set(id, (d) => {
        if (d.type === "fatal") onFatal(d.message);
        else if (d.type === "out") parser.feed(d.text);
        else if (d.type === "done") { parser.end(); d.fatal ? onFatal(d.text) : onDone(); }
      });
      e.w.postMessage({ type: "run", id, dir, from });
    });
    if (r.fatal) return { error: r.message };
    return { warnings: "", tests: r.tests, stderr: r.stderr };
  }

  let corePromise = null;
  const core = () => corePromise || (corePromise = import("./runner-core.js"));

  async function run(ex, code, preludes, lang = "c") {
    const prelude = preludes[lang];
    let r;
    if (lang === "py") r = await runPy(ex, code, prelude);
    else if (lang === "java") r = await runJava(ex, code, prelude, await core());
    else r = await runClang(ex, code, prelude, lang);
    if (r.error || r.ok === false) return r;
    const passed = r.tests.filter((t) => t.status === "pass").length;
    return { ok: true, stage: "run", warnings: r.warnings, tests: r.tests, stdout: "", stderr: r.stderr.slice(-6000),
      passed, total: r.tests.length, solved: r.tests.length > 0 && passed === r.tests.length };
  }

  return {
    prefetch(lang = "c") { worker(ENGINE[lang]); },
    run,
    ready(lang = "c") { return !!E[ENGINE[lang]]?.ready; },
    progress(lang = "c") { return lastProgress[ENGINE[lang]] || { phase: "idle", done: 0, total: 0 }; },
    /** fn(progress, engineName) for every engine; returns an unsubscribe function. */
    onProgress(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    engine: (lang) => ENGINE[lang],
  };
})();
