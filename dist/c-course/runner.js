// In-browser replacement for POST /api/run: compiles with clang in a worker
// (clang-worker.js) and runs each test in another worker (run-worker.js) with a
// time limit. run() resolves to the same shape as server.py run_code().
window.CRunner = (() => {
  let clang = null, ready = false, nextId = 0;
  const pending = new Map(), listeners = new Set();
  let progress = { phase: "idle", done: 0, total: 0 };
  const emit = (p) => { progress = p; listeners.forEach((fn) => fn(p)); };

  function worker() {
    if (clang) return clang;
    clang = new Worker("clang-worker.js", { type: "module" });
    clang.onmessage = ({ data }) => {
      if (data.type === "progress") emit({ phase: data.phase, done: data.done, total: data.total });
      else if (data.type === "ready") { ready = true; emit({ phase: "ready", done: 1, total: 1 }); }
      else if (data.type === "error") { emit({ phase: "error", message: data.message }); clang.terminate(); clang = null; failAll(data.message); }
      else if (data.type === "compiled") { const p = pending.get(data.id); pending.delete(data.id); p && p(data); }
    };
    clang.onerror = (e) => { emit({ phase: "error", message: e.message || "worker error" }); clang = null; failAll(e.message); };
    clang.postMessage({ type: "warm" });
    return clang;
  }
  function failAll(msg) { for (const [id, p] of pending) { pending.delete(id); p({ ok: false, fatal: true, compiler: msg }); } }

  const COMPILE_LIMIT = 30000;   // a pathological source (macro bombs…) must not hang the page
  function compile(prelude, ex, code) {
    const id = ++nextId;
    return new Promise((resolve) => {
      let timer = null;
      pending.set(id, (r) => { clearTimeout(timer); resolve(r); });
      worker().postMessage({ type: "compile", id, prelude, ex: { header: ex.header, helpers: ex.helpers, tests: ex.tests }, code });
      const arm = () => {   // the clock starts once clang is loaded, not during the download
        if (!ready) return setTimeout(arm, 500);
        timer = setTimeout(() => {
          if (!pending.has(id)) return;
          clang.terminate(); clang = null; ready = false;
          failAll("Compilation timed out (30s) / La compilación superó 30 s");
        }, COMPILE_LIMIT);
      };
      arm();
    });
  }

  const GLOBAL_LIMIT = 60000;
  function runTests(wasm) {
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
        w.onerror = (e) => { e.preventDefault(); stderr += (e.message || "runner error") + "\n"; finish(); };
        w.postMessage({ wasm: wasm.slice(), from });
      };
      start(0);
    });
  }

  async function run(ex, code, prelude) {
    const c = await compile(prelude, ex, code);
    if (c.fatal) return { error: c.compiler };
    if (!c.ok) return { ok: false, stage: "compile", compiler: c.compiler };
    const { tests, stderr } = await runTests(c.wasm);
    const passed = tests.filter((t) => t.status === "pass").length;
    return { ok: true, stage: "run", warnings: c.warnings, tests, stdout: "", stderr: stderr.slice(-6000),
      passed, total: tests.length, solved: tests.length > 0 && passed === tests.length };
  }

  return {
    prefetch() { worker(); },
    run,
    get ready() { return ready; },
    get progress() { return progress; },
    onProgress(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
})();
