// Compile a submission with clang (WebAssembly build) and run its tests, one fresh
// instance per test. Shared by the browser workers and web/verify.mjs (Node).
// The C side of the protocol lives in harness/prelude_wasm.h.

export const CFLAGS = [
  "-std=c11", "-O1", "-Wall", "-Wextra", "-Wno-unused-parameter", "-Wno-unused-function",
  "-fsanitize=undefined", "-fsanitize-minimal-runtime", "-fno-sanitize-recover=undefined",
  "-Wl,-z,stack-size=8388608", "-Wl,--stack-first",
];

// C++: libc++ with exceptions off, bounds-checked containers (hardening traps → "abort").
export const CXXFLAGS = [
  "-std=c++17", "-O1", "-Wall", "-Wextra", "-Wno-unused-parameter", "-Wno-unused-function", "-Wno-sign-compare",
  "-fno-exceptions", "-D_LIBCPP_HARDENING_MODE=_LIBCPP_HARDENING_MODE_FAST",
  "-fsanitize=undefined", "-fsanitize-minimal-runtime", "-fno-sanitize-recover=undefined",
  "-Wl,-z,stack-size=8388608", "-Wl,--stack-first",
];

/** Same layout as server.py build_source(), so line numbers match. For C++ pass the C++ prelude. */
export function buildSource(prelude, ex, code, lang = "c") {
  return [
    prelude, "\n",
    ex.header || "", "\n",
    lang === "cpp" ? '#line 1 "solucion.cpp"\n' : '#line 1 "solucion.c"\n', code, "\n",
    '#line 1 "tests.c"\n', ex.helpers || "", "\n",
    "static void run_tests(void) {\n", ex.tests || "", "\n}\n",
    "int main(void) { run_tests(); __t_finish(); return 0; }\n",
  ].join("");
}

const cleanDiag = (s) => s.replace(/\/tmp\/main-[\w]+\.o/g, "main.o");

/** runClang comes from @yowasp/clang. Returns {ok, wasm, warnings} or {ok: false, compiler}. */
export async function compile(runClang, source, lang = "c") {
  const dec = new TextDecoder();
  let diag = "";
  const sink = (bytes) => { if (bytes) diag += dec.decode(bytes, { stream: true }); };
  try {
    const cpp = lang === "cpp";
    const out = await runClang([cpp ? "clang++" : "clang", ...(cpp ? CXXFLAGS : CFLAGS), cpp ? "main.cpp" : "main.c", "-o", "main.wasm"],
      { [cpp ? "main.cpp" : "main.c"]: source },
      { stdout: sink, stderr: sink, fetchProgress: () => {} });
    return { ok: true, wasm: out["main.wasm"], warnings: cleanDiag(diag) };
  } catch (e) {
    if (e && e.code !== undefined) return { ok: false, compiler: cleanDiag(diag) || String(e.message) };
    throw e;
  }
}

class Exit { constructor(code, stack) { this.code = code; this.stack = stack; } }

// Exit codes written by prelude_wasm.h
const BY_CODE = { 0: "pass", 3: "fail", 86: "memory", 87: "abort", 88: "segfault" };
const LIBC = new Set(["main", "run_tests", "_start", "abort", "exit", "_exit", "malloc", "free", "calloc", "realloc",
  "memset", "memcpy", "memmove", "strlen", "strcmp", "strcpy", "printf", "fprintf", "puts", "putchar", "fputs",
  "fflush", "snprintf", "vsnprintf", "vfprintf", "qsort", "write", "read"]);

/** Name of the deepest user function in a stack trace (V8, Firefox and Safari formats). */
function userFrame(stack) {
  if (!stack) return null;
  for (const line of stack.split("\n")) {
    const m = line.match(/wasm-function\[([A-Za-z_]\w*)\]/) || line.match(/(?:^\s*at\s+|^)(?:[\w$.]*\.)?([A-Za-z_]\w*)\s*(?:\(|@)wasm/);
    if (m && !m[1].startsWith("_") && !LIBC.has(m[1]) && !/^(wasm|anonymous)/.test(m[1])) return m[1];
  }
  return null;
}

function classifyTrap(e) {
  const msg = String(e && e.message || e);
  if (e instanceof RangeError || /call stack|too much recursion|stack overflow/i.test(msg))
    return ["segfault", "stack-overflow: infinite recursion or a recursion too deep / recursión infinita o demasiado profunda"];
  if (/divide by zero|division by zero/i.test(msg)) return ["fpe", "division by zero / división entre cero"];
  if (/integer overflow|remainder by zero/i.test(msg)) return ["fpe", "arithmetic error / error aritmético"];
  if (/out of bounds|index out of bounds/i.test(msg))
    return ["segfault", "SEGV: access to memory that does not exist (a pointer to freed memory or garbage?) / acceso a memoria inexistente (¿puntero a memoria liberada o basura?)"];
  if (/unreachable/i.test(msg)) return ["abort", "abort() / trap"];
  return ["crash", msg];
}

/**
 * Run test number `idx` of a compiled module (synchronous).
 * Returns {end: true, count} when the program has no test with that index,
 * otherwise {name, status, ms, details, output, stderr}.
 * hooks.onStart(secs, name) fires when the test body starts (for a watchdog).
 */
export function runTest(module, idx, hooks = {}) {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const out = [], err = [], files = new Map();
  let cap = null, nextFd = 10, t0 = 0, mem = null, started = false;
  const u8 = () => new Uint8Array(mem.buffer), dv = () => new DataView(mem.buffer);
  const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

  const wasi = {
    fd_write(fd, iovs, n, nwritten) {
      let total = 0;
      for (let i = 0; i < n; i++) {
        const p = dv().getUint32(iovs + 8 * i, true), l = dv().getUint32(iovs + 8 * i + 4, true);
        const bytes = u8().slice(p, p + l);
        total += l;
        if (fd === 1) (cap || out).push(bytes);
        else if (fd === 2) err.push(bytes);
        else if (!files.has(fd)) return 8; // EBADF
      }
      dv().setUint32(nwritten, total, true);
      return 0;
    },
    fd_read(fd, iovs, n, nread) {
      const f = files.get(fd);
      if (!f && fd !== 0) return 8;
      let total = 0;
      for (let i = 0; f && i < n; i++) {
        const p = dv().getUint32(iovs + 8 * i, true), l = dv().getUint32(iovs + 8 * i + 4, true);
        const chunk = f.data.subarray(f.pos, f.pos + l);
        u8().set(chunk, p); f.pos += chunk.length; total += chunk.length;
        if (chunk.length < l) break;
      }
      dv().setUint32(nread, total, true);
      return 0;
    },
    fd_close(fd) { if (fd <= 2) return 0; return files.delete(fd) ? 0 : 8; },
    fd_seek(fd, offset, whence, newOffset) {
      const f = files.get(fd);
      if (!f) return fd <= 2 ? 70 : 8; // ESPIPE / EBADF
      const off = Number(offset);
      const pos = whence === 0 ? off : whence === 1 ? f.pos + off : f.data.length + off;
      if (pos < 0) return 28; // EINVAL
      f.pos = pos; dv().setBigUint64(newOffset, BigInt(pos), true);
      return 0;
    },
    fd_fdstat_get(fd, buf) {
      if (fd > 2 && !files.has(fd)) return 8;
      u8().fill(0, buf, buf + 24);
      dv().setUint8(buf, fd <= 2 ? 2 : 4); // character device / regular file
      dv().setBigUint64(buf + 8, 0xFFFFFFFFFFFFFFFFn, true);
      dv().setBigUint64(buf + 16, 0xFFFFFFFFFFFFFFFFn, true);
      return 0;
    },
    fd_fdstat_set_flags() { return 0; },
    fd_prestat_get() { return 8; },
    fd_prestat_dir_name() { return 8; },
    proc_exit(code) { throw new Exit(code, new Error().stack); },
    args_sizes_get(argc, size) { dv().setUint32(argc, 0, true); dv().setUint32(size, 0, true); return 0; },
    args_get() { return 0; },
    environ_sizes_get(c, s) { dv().setUint32(c, 0, true); dv().setUint32(s, 0, true); return 0; },
    environ_get() { return 0; },
    clock_res_get(id, out) { dv().setBigUint64(out, 1000n, true); return 0; },
    clock_time_get(id, prec, out) {
      const ns = id === 0 ? BigInt(Date.now()) * 1000000n : BigInt(Math.round(now() * 1e6));
      dv().setBigUint64(out, ns, true);
      return 0;
    },
    random_get(buf, len) { for (let i = 0; i < len; i++) u8()[buf + i] = (Math.random() * 256) | 0; return 0; },
    sched_yield() { return 0; },
  };
  const env = {
    t_selected: () => idx,
    t_start: (secs) => {
      started = true; t0 = now();
      const text = dec.decode(concat(out));
      const m = text.match(/@@@S\|([^\n]*)\n?$/);
      hooks.onStart && hooks.onStart(secs, m ? unesc(m[1]) : "");
    },
    cap_begin: () => { cap = []; },
    cap_end: (ptr, max) => {
      const bytes = concat(cap || []); cap = null;
      const n = Math.min(bytes.length, max);
      u8().set(bytes.subarray(0, n), ptr);
      return n;
    },
    fd_from: (ptr, len) => { const fd = nextFd++; files.set(fd, { data: u8().slice(ptr, ptr + len), pos: 0 }); return fd; },
  };
  const imports = {
    env,
    wasi_snapshot_preview1: new Proxy(wasi, { get: (t, k) => t[k] || (() => 52 /* ENOSYS */) }),
  };

  let code = 0, trap = null, stack = null;
  try {
    const inst = new WebAssembly.Instance(module, imports);
    mem = inst.exports.memory;
    inst.exports._start();
  } catch (e) {
    if (e instanceof Exit) { code = e.code; stack = e.stack; }
    else { trap = e; stack = e && e.stack; }
  }
  const ms = started ? Math.round(now() - t0) : 0;

  // ---- parse stdout (same protocol as server.py) ----
  const text = dec.decode(concat(out));
  const lines = text.split("\n");
  const s = lines.findIndex((l) => l.startsWith("@@@S|"));
  if (s < 0) {
    const n = lines.find((l) => l.startsWith("@@@N|"));
    if (n) return { end: true, count: +n.slice(5) };
    // crashed before reaching the selected test (code outside TEST blocks)
    return { end: true, count: idx, crash: trap ? classifyTrap(trap)[1] : `exit ${code}` };
  }
  const name = unesc(lines[s].slice(5));
  const details = [], other = [];
  for (const line of lines.slice(s + 1)) {
    if (line.startsWith("@@@D|")) {
      const p = line.slice(5).split("|");
      while (p.length < 4) p.push("");
      details.push({ kind: p[0], expr: p[1], expected: p[2], got: p[3] });
    } else other.push(line);
  }
  let status, stderr = dec.decode(concat(err));
  if (trap) {
    const [st, msg] = classifyTrap(trap);
    status = st;
    stderr += `==ERROR: ${msg}\n`;
  } else status = BY_CODE[code] || "exit";
  if (/signed integer overflow/.test(stderr))
    stderr += "Nota: en el navegador `long` ocupa 32 bits (como en Windows); si cuentas con 64, usa `long long`.\n" +
      "Note: in the browser `long` is 32 bits (like on Windows); if you need 64, use `long long`.\n";
  if (status !== "pass" && status !== "fail") {
    const fn = userFrame(stack);
    if (fn) stderr += `    #0 in ${fn}()\n`;
  }
  return { name, status, ms, details, output: other.join("\n").replace(/^\n+|\n+$/g, ""), stderr };
}

/** Run every test in-process (no timeouts). Result has the same shape as server.py run_code(). */
export function runAll(module, warnings = "") {
  const tests = [];
  let stderr = "";
  for (let i = 0; ; i++) {
    const r = runTest(module, i);
    if (r.end) { if (r.crash) stderr += r.crash + "\n"; break; }
    if (r.stderr) stderr += `[${r.name}]\n${r.stderr}`;
    tests.push(r);
  }
  return result(tests, stderr, warnings);
}

export function result(tests, stderr, warnings) {
  const passed = tests.filter((t) => t.status === "pass").length;
  return { ok: true, stage: "run", warnings, tests, stdout: "", stderr: stderr.slice(-6000), passed, total: tests.length,
    solved: tests.length > 0 && passed === tests.length };
}

function concat(chunks) {
  const n = chunks.reduce((a, c) => a + c.length, 0), outb = new Uint8Array(n);
  let o = 0; for (const c of chunks) { outb.set(c, o); o += c.length; }
  return outb;
}
const unesc = (s) => s.replace(/\\x7c/g, "|");

/**
 * Incremental parser of the text protocol the Python and Java harnesses print
 * (@@@D detail, @@@E error, @@@R result, @@@C compile error, @@@N end), same as server.py
 * parse_output(). feed() takes chunks of text; onTest(r) fires for each finished test.
 */
export function parseProtocol(onTest, onStart = () => {}) {
  let buf = "", details = [], other = [], errs = [], n = 0;
  const unescape = (s) => s.replace(/\\n/g, "\n").replace(/\\x7c/g, "|");
  const state = { compileError: null };
  function line(l) {
    if (l.startsWith("@@@E|")) errs.push(unescape(l.slice(5)));
    else if (l.startsWith("@@@D|")) {
      const p = l.slice(5).split("|");
      while (p.length < 4) p.push("");
      details.push({ kind: p[0], expr: p[1], expected: p[2], got: p[3] });
    } else if (l.startsWith("@@@C|")) state.compileError = unescape(l.slice(5));
    else if (l.startsWith("@@@N|")) { /* end marker */ }
    else if (l.startsWith("@@@S|")) { const [, idx, secs, name] = l.split("|"); onStart({ idx: +idx, secs: +secs, name: name.replace(/\\x7c/g, "|") }); }
    else if (l.startsWith("@@@R|")) {
      const [, status, name, ms] = l.split("|");
      onTest({ name: name.replace(/\\x7c/g, "|"), status, ms: Math.round(+ms || 0), details, output: other.join("\n").replace(/^\n+|\n+$/g, ""), stderr: errs.join("\n") });
      details = []; other = []; errs = []; n++;
    } else other.push(l);
  }
  return {
    feed(text) { buf += text; let i; while ((i = buf.indexOf("\n")) >= 0) { line(buf.slice(0, i)); buf = buf.slice(i + 1); } },
    end() { if (buf) { line(buf); buf = ""; } },
    get compileError() { return state.compileError; },
    get count() { return n; },
  };
}

const JAVA_IMPORTS = "import java.util.*; import java.util.function.*; import java.util.stream.*; import java.util.concurrent.*; import java.util.concurrent.atomic.*; import java.util.concurrent.locks.*;";

/** Same layout as server.py build_source() for Java: line 1 is the imports, then the learner's code. */
export function buildJavaSource(prelude, ex, code) {
  const userLines = code.split("\n").length;
  return [
    JAVA_IMPORTS, "\n", code, "\n",
    prelude, "\n", ex.header || "", "\n",
    "public class Main extends __T {\n", ex.helpers || "", "\n",
    "public static void main(String[] __a) {\n__userLines = ", String(userLines), ";\n",
    ex.tests || "", "\n",
    "__run(__a.length > 0 ? Integer.parseInt(__a[0]) : 0);\nSystem.exit(0);\n}\n}\n",
  ].join("");
}

/** javac messages: Main.java line N is Solution.java line N-1 (the imports take line 1). */
export function javaDiag(text, userLines) {
  return text.replace(/(?:\S*\/)?Main\.java:(\d+):/g, (m, n) => (+n >= 2 && +n <= userLines + 1 ? `Solution.java:${n - 1}:` : `tests.java:${n}:`));
}
