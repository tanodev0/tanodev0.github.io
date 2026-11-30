/* Big O estimator for C source. Heuristic, not a proof: it reads loop structure,
 * recursion shape and library calls. Works in the browser (window.BigO) and in node. */
(function (root) {
  "use strict";

  // ---------------------------------------------------------- complexity values
  // { p: polynomial degree (0.5 steps), l: log degree, e: 0 | 1 (exponential) }
  const C = (p = 0, l = 0, e = 0) => ({ p, l, e });
  const mul = (a, b) => C(a.p + b.p, a.l + b.l, a.e || b.e ? 1 : 0);
  const cmp = (a, b) => (a.e - b.e) || (a.e && b.e ? 0 : (a.p - b.p) || (a.l - b.l));
  const max = (a, b) => (cmp(a, b) >= 0 ? a : b);

  function fmt(c) {
    if (c.e) return "O(2ⁿ)";
    const sup = { 2: "²", 3: "³", 4: "⁴" };
    const parts = [];
    if (c.p === 0.5) parts.push("√n");
    else if (c.p > 0) {
      const whole = Math.floor(c.p), half = c.p - whole;
      parts.push(whole === 1 ? "n" : "n" + (sup[whole] || "^" + whole));
      if (half) parts.push("√n");
    }
    if (c.l === 1) parts.push("log n");
    else if (c.l > 1) parts.push("log" + (sup[c.l] || "^" + c.l) + " n");
    return "O(" + (parts.join(" ") || "1") + ")";
  }
  function parse(str) {
    const s = String(str || "").replace(/\s+/g, " ");
    if (/2\^n|2ⁿ|n!|exp/i.test(s)) return C(0, 0, 1);
    let p = 0, l = 0;
    const deg = s.match(/n(?:\^(\d)|([²³⁴]))/);
    if (deg) p = deg[1] ? +deg[1] : { "²": 2, "³": 3, "⁴": 4 }[deg[2]];
    else if (/(^|[^a-z])(n|m|k|v|e)([^a-z]|$)/i.test(s.replace(/log\s*\w*/gi, ""))) p = 1;
    if (/[·*]\s*m|n\s*m|m\s*n/.test(s) && p === 1) p = 2;
    if (/√n|sqrt/.test(s)) p += 0.5;
    if (/log/.test(s)) l = 1;
    return C(p, l, 0);
  }

  // ---------------------------------------------------------- source helpers
  // Blank out comments, strings, char literals and preprocessor lines (keeps offsets).
  function strip(src) {
    let out = "", i = 0;
    const blank = (s) => s.replace(/[^\n]/g, " ");
    while (i < src.length) {
      const c = src[i], d = src[i + 1];
      if (c === "/" && d === "/") { const j = src.indexOf("\n", i); const e = j < 0 ? src.length : j; out += blank(src.slice(i, e)); i = e; }
      else if (c === "/" && d === "*") { const j = src.indexOf("*/", i + 2); const e = j < 0 ? src.length : j + 2; out += blank(src.slice(i, e)); i = e; }
      else if (c === '"' || c === "'") {
        let j = i + 1; while (j < src.length && src[j] !== c && src[j] !== "\n") j += src[j] === "\\" ? 2 : 1;
        out += c + blank(src.slice(i + 1, j)) + (src[j] === c ? c : ""); i = j + 1;
      } else if (c === "#" && (i === 0 || src[i - 1] === "\n")) { const j = src.indexOf("\n", i); const e = j < 0 ? src.length : j; out += blank(src.slice(i, e)); i = e; }
      else { out += c; i++; }
    }
    return out;
  }
  function match(s, i, open, close) {          // index of the bracket closing s[i]
    let depth = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === open) depth++;
      else if (s[j] === close && --depth === 0) return j;
    }
    return s.length - 1;
  }
  const lineAt = (s, i) => s.slice(0, i).split("\n").length;
  const KW = new Set(["if", "for", "while", "switch", "return", "sizeof", "else", "do", "case"]);

  function functions(s) {
    const fns = {};
    let depth = 0, last = 0;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "{") {
        if (depth === 0) {
          const head = s.slice(last, i);
          const m = head.match(/([A-Za-z_]\w*)\s*\(([\s\S]*)\)\s*$/);
          if (m && !KW.has(m[1]) && !/\b(struct|typedef|enum|union)\s*\w*\s*$/.test(head.trim().split("(")[0].trim().replace(/\w+$/, "") || "")) {
            const end = match(s, i, "{", "}");
            fns[m[1]] = { name: m[1], start: i, end, body: s.slice(i + 1, end), off: i + 1, params: m[2] };
            i = end; last = end + 1; continue;
          }
        }
        depth++;
      } else if (s[i] === "}") { depth--; if (depth === 0) last = i + 1; }
      else if (s[i] === ";" && depth === 0) last = i + 1;
    }
    return fns;
  }

  // ---------------------------------------------------------- loop classification
  function loopFactor(kind, header, body, outerBody, outerHeader) {
    const h = header.replace(/\s+/g, " ");
    const cond = kind === "for" ? (h.split(";")[1] || "") : h;
    // open-addressing probe: condition is a table slot test, not a size bound
    const wraps = /&\s*\(?\s*\w+\s*-\s*1|%/.test(kind === "for" ? (h.split(";")[2] || "") : body);
    if (wraps && /^\s*\w+(->\w+)?\s*\[[^\]]+\]\s*(&&|$)/.test(cond) && !/[<>]/.test(cond.replace(/->/g, "."))) return { f: C(), why: "hash" };
    // heap sift / tree walk by index doubling
    if (/\b2\s*\*\s*(?!sizeof)[A-Za-z_]\w*\b(?!\s*\[)|\b(?!sizeof)[A-Za-z_]\w*\s*\*\s*2\b|\(\s*\w+\s*-\s*1\s*\)\s*\/\s*2/.test(body + " " + h) && !(kind === "for" && /^\s*\w+\s*(\+\+|--)\s*$|^\s*(\+\+|--)\s*\w+\s*$/.test(h.split(";")[2] || "")) && !/\bfor\b|\bwhile\b/.test(body)) return { f: C(0, 1), why: "log" };
    // neighbours of a node inside a queue loop: sum of degrees overall
    if (kind === "for" && /\[/.test(cond.replace(/^[^<>]*[<>]=?/, "")) && /\bhead\s*<\s*tail\b|\btop\s*>\s*0\b/.test(outerHeader || "")) return { f: C(), why: "amortized" };
    if (kind === "for") {
      const [init = "", cond = "", inc = ""] = h.split(";");
      if (/\*=|\/=|>>=|<<=|=\s*\w+\s*[*/]\s*2\b|=\s*\w+\s*(>>|<<)\s*1\b/.test(inc)) return { f: C(0, 1), why: "log" };
      if (/\w+\s*\*\s*\w+\s*<=?/.test(cond) && !/\[/.test(cond)) return { f: C(0.5), why: "sqrt" };
      const bound = cond.replace(/^[^<>!=]*[<>]=?|^[^<>!=]*!=/, "");
      if (/</.test(cond) && (/^\s*\d+\s*$/.test(bound) || (/^\s*[\d\s+\-*()]+$/.test(bound) && bound.trim()))) {
        const v = Number(bound.replace(/[^\d]/g, "")) || 0;
        if (v <= 256) return { f: C(), why: "const" };
      }
      if (/^\s*\d+\s*$/.test(cond.replace(/^[^>]*>=?/, "")) && /--|-=/.test(inc) && /^\s*\w+\s*=\s*\d+\s*$/.test(init.replace(/^\s*int\s+/, "")) ) {
        const v = Number(init.replace(/[^\d]/g, "")); if (v <= 256) return { f: C(), why: "const" };
      }
      // BFS level loop: for (i < size) where size = tail - head
      const bv = (bound.match(/^\s*([A-Za-z_]\w*)\s*$/) || [])[1];
      if (bv && outerBody && new RegExp("\\b" + bv + "\\s*=\\s*\\w+\\s*-\\s*\\w+").test(outerBody)) return { f: C(), why: "amortized" };
      return { f: C(1), why: "n" };
    }
    // while / do-while
    if (/>>=|\/=|>>\s*1|\/\s*2/.test(h) || /\b\w+\s*(>>=|\/=)\s*\d/.test(body)) return { f: C(0, 1), why: "log" };
    if (/\/\s*2|>>\s*1/.test(body) && (/\bmid\b/.test(body) || /\b(lo|hi|left|right|l|r)\s*=\s*\w+\s*[+-]\s*1\b/.test(body))) return { f: C(0, 1), why: "log" };
    if (/&=\s*\w+\s*-\s*1|&\s*\(\s*\w+\s*-\s*1\s*\)/.test(body + h)) return { f: C(0, 1), why: "log" };
    return { f: C(1), why: "n" };
  }
  // A while nested in another loop whose progress variable lives outside: each element
  // enters/leaves once overall (sliding window, monotonic stack, BFS queue).
  function amortized(header, body, outerHeader, outerBody) {
    const text = header + " " + body;
    const moved = new Set();
    for (const m of text.matchAll(/(\+\+|--)\s*([A-Za-z_]\w*)|([A-Za-z_]\w*)\s*(\+\+|--)/g)) moved.add(m[2] || m[3]);
    if (/\bhead\s*<\s*tail\b/.test(header)) return true;
    for (const v of moved) {
      const declaredInside = new RegExp("\\b(int|long|char|unsigned|size_t|bool)\\s+\\**\\s*" + v + "\\b|\\b(int|long|char|unsigned|size_t|bool)\\b[^;]*,\\s*\\**\\s*" + v + "\\s*[=,;]").test(outerBody);
      const resetInside = new RegExp("\\b" + v + "\\s*=\\s*(-?\\d+|NULL)\\s*;").test(outerBody.replace(body, ""));
      if (!declaredInside && !resetInside && !new RegExp("\\b" + v + "\\b").test(outerHeader.split(";")[0] || "")) return true;
    }
    return false;
  }

  // ---------------------------------------------------------- analysis
  function analyze(code, entryNames) {
    const s = strip(code);
    const fns = functions(s);
    const memo = {}, notes = [];
    const note = (txt, at) => notes.push({ txt, line: lineAt(s, at) });

    function costOfCall(name, at, inLoop) {
      if (name === "qsort") { note("qsort", at); return { c: C(1, 1), amort: false }; }
      if (name === "bsearch") return { c: C(0, 1), amort: false };
      if (!fns[name]) return { c: C(), amort: false };
      const r = fnCost(name);
      return { c: r.c, amort: r.amort && inLoop };
    }

    // cost of a statement sequence (offset = absolute index of seq start)
    function seqCost(seq, off, ctx) {
      let total = C(), i = 0;
      const re = /\b(for|while|do)\b|([A-Za-z_]\w*)\s*\(/g;
      let m;
      while ((m = re.exec(seq))) {
        const at = off + m.index;
        if (m[1]) {
          const kind = m[1];
          let header = "", bodyStart, bodyEnd, j = m.index + kind.length;
          if (kind === "do") {
            while (/\s/.test(seq[j])) j++;
            bodyStart = j; bodyEnd = seq[j] === "{" ? match(seq, j, "{", "}") : seq.indexOf(";", j);
            const w = seq.slice(bodyEnd + 1).match(/^\s*while\s*\(/);
            let after = bodyEnd + 1;
            if (w) { const ps = bodyEnd + 1 + w[0].length - 1; const pe = match(seq, ps, "(", ")"); header = seq.slice(ps + 1, pe); after = pe + 1; }
            re.lastIndex = after;
          } else {
            while (/\s/.test(seq[j])) j++;
            if (seq[j] !== "(") continue;
            const pe = match(seq, j, "(", ")");
            header = seq.slice(j + 1, pe);
            j = pe + 1; while (/\s/.test(seq[j])) j++;
            bodyStart = j;
            if (seq[j] === "{") bodyEnd = match(seq, j, "{", "}");
            else { let d = 0; bodyEnd = j; for (; bodyEnd < seq.length; bodyEnd++) { const ch = seq[bodyEnd]; if (ch === "(") d++; else if (ch === ")") d--; else if (ch === ";" && d === 0) break; } }
            re.lastIndex = bodyEnd + 1;
          }
          const body = seq.slice(bodyStart, bodyEnd + 1);
          let { f, why } = loopFactor(kind === "for" ? "for" : "while", header, body, ctx.outerBody, ctx.outerHeader);
          if (why === "n" && kind !== "for" && /\bhead\s*<\s*tail\b/.test(header) && ctx.grid) { f = C(2); why = "cells"; }
          if (ctx.depth > 0 && kind !== "for" && amortized(header, body, ctx.outerHeader || "", ctx.outerBody || "")) { f = C(); why = "amortized"; }
          if (why === "amortized") note("amortized", at);
          else if (why === "log") note("log", at);
          else if (why === "hash") note("hash", at);
          else if (why === "cells") note("cells", at);
          else if (why === "n") note("loop", at);
          const inner = seqCost(body.replace(/^\{|\}$/g, " "), off + bodyStart, { depth: ctx.depth + 1, outerHeader: header, outerBody: body });
          // header calls (e.g. strlen in condition) run every iteration
          const hc = seqCost(header, at, { ...ctx, depth: ctx.depth + 1 });
          total = max(total, mul(f, max(inner, hc)));
        } else {
          const name = m[2];
          if (KW.has(name) || name === ctx.self) continue;
          const r = costOfCall(name, at, ctx.depth > 0);
          if (name === "strlen" && ctx.depth > 0) {
            const arg = seq.slice(m.index + m[0].length).match(/^\s*([A-Za-z_]\w*)\s*\)/);
            if (arg && ctx.params && new RegExp("\\b" + arg[1] + "\\b").test(ctx.params)) { total = max(total, C(1)); note("strlen", at); }
            continue;
          }
          total = max(total, r.amort ? C() : r.c);
          if (r.amort) total = max(total, C());
        }
      }
      return total;
    }

    function fnCost(name) {
      if (memo[name]) return memo[name];
      memo[name] = { c: C(), amort: false };                    // cycle guard
      const fn = fns[name];
      const body = fn.body;
      const selfRe = new RegExp("\\b" + name + "\\s*\\(", "g");
      const calls = [...body.matchAll(selfRe)];
      const grid = /\*\*\s*(grid|board|image|matrix|mat|g)\b/.test(fn.params);
      // union-find root lookup is effectively O(1) (inverse Ackermann)
      if (/\bwhile\s*\(\s*(\w+)\s*\[\s*(\w+)\s*\]\s*!=\s*\2\s*\)|\?\s*\w+\s*:\s*\(?\s*\w+\s*\[\s*\w+\s*\]\s*=\s*\w+\s*\(/.test(body) && /par|parent|root|\bp\b/.test(body)) {
        note("uf", fn.off); memo[name] = { c: C(), amort: false, rec: null }; return memo[name];
      }
      let local = seqCost(body, fn.off, { depth: 0, self: name, grid, params: fn.params });
      let c = local, amort = false, rec = null;
      if (calls.length) {
        const lastCall = calls[calls.length - 1].index;
        const args = calls.map((m) => body.slice(m.index, match(body, m.index + m[0].length - 1, "(", ")") + 1)).join(" ");
        const afterLast = body.slice(lastCall).replace(/^[^;]*;/, "");
        const undo = /\]\s*=\s*(false|0|\w+)\s*;|\blen\s*--|\w+\s*--\s*;|=\s*false/.test(afterLast) && !/->(left|right)/.test(args);
        const inLoop = /\b(for|while)\b/.test(body.slice(0, lastCall)) && (() => {
          // is any self call inside a loop body?
          const st = strip(body);
          for (const m of st.matchAll(/\b(for|while)\b\s*\(/g)) {
            const ps = m.index + m[0].length - 1, pe = match(st, ps, "(", ")");
            let j = pe + 1; while (/\s/.test(st[j])) j++;
            const be = st[j] === "{" ? match(st, j, "{", "}") : st.indexOf(";", j);
            if (calls.some((c) => c.index > j && c.index < be)) return true;
          }
          return false;
        })();
        const marks = /\[[^\]]*\]\s*\[[^\]]*\]\s*=(?!=)|\bvisited\b|\bseen\b/.test(body);
        const memoized = /\bmemo\b|\bcache\b/.test(body);
        if (/->\s*(left|right|next)/.test(args)) { rec = "tree"; c = mul(C(1), local); }
        else if (/\/\s*2|\bmid\b|>>\s*1/.test(args)) { rec = "divide"; c = calls.length >= 2 ? mul(C(1, 1), C(0, 0)) : mul(C(0, 1), local); if (calls.length >= 2 && local.p === 0) c = C(1); }
        else if (memoized) { rec = "memo"; c = mul(C(1), local); }
        else if (/\(\s*\*\s*\w+\s*\)\s*\+\+|\+\+\s*\(\s*\*\s*\w+\s*\)|\*\s*\w+\s*\+=/.test(body)) { rec = "parse"; c = C(1); }
        else if (marks && !undo) { rec = "visit"; c = mul(/\[[^\]]*\]\s*\[[^\]]*\]\s*=(?!=)/.test(body) ? C(2) : C(1), local); amort = true; }
        else if (calls.length >= 2 || inLoop) { rec = "exp"; c = C(0, 0, 1); }
        else { rec = "linear"; c = mul(C(1), local); }
        note("rec-" + rec, fn.off + calls[0].index);
      }
      memo[name] = { c, amort, rec };
      return memo[name];
    }

    // space: allocations sized by input, big static tables, recursion stack
    function space() {
      let sp = C(), why = [];
      for (const m of s.matchAll(/\b(malloc|calloc|realloc)\s*\(/g)) {
        const pe = match(s, m.index + m[0].length - 1, "(", ")");
        const arg = s.slice(m.index + m[0].length, pe).replace(/sizeof\s*\(?[^)]*\)?|sizeof\s+\*?\w+/g, "");
        if (/[A-Za-z_]/.test(arg)) { sp = max(sp, /\*\s*\(?\s*[A-Za-z_]\w*\s*[+\-]?\s*\d*\)?\s*\*\s*\(?[A-Za-z_]/.test(arg) ? C(2) : C(1)); why.push(lineAt(s, m.index)); }
      }
      for (const m of s.matchAll(/\b(?:int|long|char|bool|double|unsigned|short)\b[\s\w*]*?\b\w+\s*\[([^\]]+)\](\s*\[([^\]]+)\])?/g)) {
        const dim = (x) => { if (!x) return 1; try { return /[A-Za-z_]/.test(x) ? Infinity : Function("return (" + x + ")")(); } catch { return Infinity; } };
        const size = dim(m[1]) * dim(m[3]);
        if (size > 256) { sp = max(sp, m[3] && dim(m[1]) > 256 && dim(m[3]) > 256 ? C(2) : C(1)); why.push(lineAt(s, m.index)); }
      }
      for (const k of Object.keys(fns)) {
        const r = memo[k];
        if (!r || !r.rec) continue;
        sp = max(sp, r.rec === "divide" ? C(0, 1) : C(1));
      }
      return { c: sp, lines: why };
    }

    let names = (entryNames && entryNames.filter((n) => fns[n]).length) ? entryNames.filter((n) => fns[n]) : Object.keys(fns);
    // design problems: constructors/destructors don't count towards the per-operation cost
    const ops = names.filter((n) => !/(Create|Free|_new|_free)$/.test(n));
    if (ops.length && ops.length < names.length) names = ops;
    if (!names.length) return null;
    let time = C(), worst = null;
    for (const n of names) { const r = fnCost(n); if (!worst || cmp(r.c, time) > 0) { time = max(time, r.c); worst = n; } }
    for (const n of Object.keys(fns)) fnCost(n);
    const sp = space();
    const seen = new Set();
    return { time, timeText: fmt(time), space: sp.c, spaceText: fmt(sp.c), notes: notes.filter((x) => { const k = x.txt + x.line; if (seen.has(k)) return false; seen.add(k); return true; }), fn: worst };
  }

  // entry points named in the starter (so helper functions don't count twice)
  function entries(starter) { return Object.keys(functions(strip(starter || ""))); }

  const api = { analyze, entries, fmt, parse, cmp, C };
  if (typeof module !== "undefined") module.exports = api;
  else root.BigO = api;
})(this);
