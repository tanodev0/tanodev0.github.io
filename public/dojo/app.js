/* patrones.c — frontend. No build step, no framework. */
"use strict";

// ------------------------------------------------------------------ i18n
const T = {
  es: {
    heroTitle: "Aprende a reconocer el patrón", heroSub: "Cada nivel es un patrón. Programa en C, pasa los tests y desbloquea el siguiente nodo de la lista.",
    solved: "resueltos", level: "nivel", cheat: "Chuleta", start: "Empezar", you: "*tú",
    statement: "Enunciado", hints: "Pistas", solution: "Solución", pattern: "Patrón",
    showHint: "Ver pista", noMoreHints: "No hay más pistas.", hint: "Pista",
    solutionLocked: "Se desbloquea al resolverlo o tras 3 intentos.", showSolution: "Mostrar solución",
    solutionWarn: "¿Seguro? Intentarlo un poco más es lo que te hace aprender.",
    run: "Ejecutar tests", running: "Compilando y ejecutando…", reset: "Reiniciar", resetConfirm: "¿Volver al código inicial? Perderás lo que has escrito.",
    allPass: "¡Todos los tests pasan!", someFail: "tests pasan", compileError: "No compila",
    expected: "esperado", got: "obtenido", expr: "expresión", output: "salida",
    next: "Siguiente", backMap: "Volver al mapa", nextLevel: "Siguiente nivel",
    signalTitle: "Cómo reconocerlo", patternOf: "Patrón",
    st_pass: "ok", st_fail: "fallo", st_memory: "memoria", st_segfault: "segfault", st_abort: "abort", st_timeout: "tiempo", st_fpe: "div/0", st_exit: "exit", st_crash: "crash",
    n_memory: "AddressSanitizer detectó un acceso a memoria inválido (fuera de rango, use-after-free…). Mira la salida de error abajo.",
    n_segfault: "Segmentation fault: has accedido a memoria que no es tuya (¿puntero NULL? ¿índice fuera del array?).",
    n_abort: "El programa abortó (UndefinedBehaviorSanitizer o assert). Mira la salida de error abajo.",
    n_timeout: "Tiempo excedido: tu solución es demasiado lenta o tiene un bucle infinito.",
    n_fpe: "Error aritmético: probablemente una división entre cero.",
    n_exit: "Tu programa llamó a exit() con un código distinto de 0.",
    tipSignature: "El error está en el código de tests: revisa que el nombre y la firma de tu función coincidan con los del enunciado.",
    stderr: "Salida de error (stderr)", firstTry: "a la primera", xpEarned: "XP ganados", streakDays: "días de racha",
    levelDone: "¡Nivel completado!", exDone: "¡Resuelto!", attempts: "intentos",
    settings: "Ajustes", unlockAll: "Desbloquear todos los niveles", dailyGoal: "Meta diaria", resetProgress: "Borrar progreso", close: "Cerrar",
    resetProgressConfirm: "Esto borra todo tu progreso y tu código. ¿Continuar?",
    locked: "Bloqueado: resuelve el anterior primero.", streakTitle: "Racha de días seguidos", goalTitle: "Meta diaria",
    original: "propio", easy: "fácil", medium: "media", hard: "difícil", serverDown: "No hay conexión con el servidor. ¿Está corriendo python3 server.py?",
    keysHint: "⌘/Ctrl + Enter", backToEx: "Volver", darkMode: "Modo oscuro", lightMode: "Modo claro",
    language: "Lenguaje", newEx: "nuevo", optional: "opcional", optionalN: "opcionales", homeTitle: "¿Qué quieres aprender hoy?", homeSub: "Elige una carrera. El XP, la racha y la meta diaria son comunes: cambia cuando quieras.", tracksCrumb: "Carreras", levelsN: "niveles", exercisesN: "ejercicios", continueBtn: "Continuar", nextUp: "Siguiente", trackDone: "¡Carrera completada!", tocTitle: "Niveles", example: "Ejemplo", exIn: "Entrada:", exOut: "Salida:", exWhy: "Explicación:", tocOpen: "Índice de niveles", basic: "educativo", stageLearn: "Educativos para la categoría", stageLearnSub: "Piezas pequeñas: una idea cada una", stagePractice: "Ejercicios de la categoría", stagePracticeSub: "Combinan las piezas para resolver problemas reales", buildsTitle: "Piezas que combinas aquí", usedInTitle: "Esta pieza se usa en", bigoTime: "Tiempo", bigoSpace: "Memoria", bigoTarget: "Objetivo", bigoPerOp: "por operación",
    bigoOk: "Cumple el objetivo", bigoWorse: "Peor que el objetivo: los tests grandes pueden dar timeout",
    bigoBetter: "Mejor que el objetivo", splitTip: "Arrastra para cambiar el tamaño de los tests. Doble clic para plegarlos o desplegarlos.", bigoTip: "Estimación automática a partir de la estructura del código (bucles, recursión, llamadas). Pulsa una línea para ir a ella.",
    bn_loop: "bucle que recorre la entrada", bn_log: "divide el problema a la mitad (log n)", bn_amortized: "amortizado: cada elemento entra y sale una vez",
    bn_hash: "sondeo en tabla hash: O(1) de media", bn_cells: "BFS: cada celda se visita una vez", bn_qsort: "qsort: O(n log n)",
    bn_strlen: "strlen dentro de un bucle recorre la cadena entera cada vez", "bn_rec-tree": "recursión en árbol/lista: cada nodo una vez",
    "bn_rec-divide": "divide y vencerás", "bn_rec-memo": "recursión con memoización", "bn_rec-visit": "DFS que marca visitados: cada nodo una vez",
    "bn_rec-exp": "recursión con varias ramas: crece exponencialmente", "bn_rec-parse": "parser recursivo: cada carácter se consume una vez", "bn_rec-linear": "recursión lineal (una llamada por nivel)", bn_uf: "union-find con compresión: ≈ O(1)",
    line: "línea",
    exportProgress: "Exportar progreso", importProgress: "Importar progreso", importDone: "Progreso importado", importBad: "Ese archivo no es un progreso válido.",
    savedHere: "Tu progreso se guarda en este navegador. Expórtalo para llevarlo a otro.",
    ccDownload: "Descargando el compilador", ccInit: "Preparando el entorno…", ccOnce: "solo la primera vez", ccFail: "No se pudo cargar el compilador",
    courseDown: "No se pudo cargar el curso. Recarga la página.", backSite: "tanodev",
  },
  en: {
    heroTitle: "Learn to spot the pattern", heroSub: "Each level is one pattern. Write C, pass the tests and unlock the next node in the list.",
    solved: "solved", level: "level", cheat: "Cheat sheet", start: "Start", you: "*you",
    statement: "Problem", hints: "Hints", solution: "Solution", pattern: "Pattern",
    showHint: "Show hint", noMoreHints: "No more hints.", hint: "Hint",
    solutionLocked: "Unlocks once solved or after 3 attempts.", showSolution: "Show solution",
    solutionWarn: "Sure? Struggling a bit longer is what makes you learn.",
    run: "Run tests", running: "Compiling and running…", reset: "Reset", resetConfirm: "Go back to the starter code? You'll lose what you wrote.",
    allPass: "All tests pass!", someFail: "tests pass", compileError: "Doesn't compile",
    expected: "expected", got: "got", expr: "expression", output: "output",
    next: "Next", backMap: "Back to map", nextLevel: "Next level",
    signalTitle: "How to recognize it", patternOf: "Pattern",
    st_pass: "ok", st_fail: "fail", st_memory: "memory", st_segfault: "segfault", st_abort: "abort", st_timeout: "timeout", st_fpe: "div/0", st_exit: "exit", st_crash: "crash",
    n_memory: "AddressSanitizer caught an invalid memory access (out of bounds, use-after-free…). See the error output below.",
    n_segfault: "Segmentation fault: you touched memory that isn't yours (NULL pointer? index outside the array?).",
    n_abort: "The program aborted (UndefinedBehaviorSanitizer or assert). See the error output below.",
    n_timeout: "Time limit exceeded: your solution is too slow or loops forever.",
    n_fpe: "Arithmetic error: probably a division by zero.",
    n_exit: "Your program called exit() with a non-zero code.",
    tipSignature: "The error is inside the test code: check that your function's name and signature match the problem.",
    stderr: "Error output (stderr)", firstTry: "first try", xpEarned: "XP earned", streakDays: "day streak",
    levelDone: "Level complete!", exDone: "Solved!", attempts: "attempts",
    settings: "Settings", unlockAll: "Unlock every level", dailyGoal: "Daily goal", resetProgress: "Reset progress", close: "Close",
    resetProgressConfirm: "This erases all your progress and code. Continue?",
    locked: "Locked: solve the previous one first.", streakTitle: "Days in a row", goalTitle: "Daily goal",
    original: "original", easy: "easy", medium: "medium", hard: "hard", serverDown: "Can't reach the server. Is python3 server.py running?",
    keysHint: "⌘/Ctrl + Enter", backToEx: "Back", darkMode: "Dark mode", lightMode: "Light mode",
    language: "Language", newEx: "new", optional: "optional", optionalN: "optional", homeTitle: "What do you want to learn today?", homeSub: "Pick a track. XP, streak and daily goal are shared: switch whenever you like.", tracksCrumb: "Tracks", levelsN: "levels", exercisesN: "exercises", continueBtn: "Continue", nextUp: "Next", trackDone: "Track completed!", tocTitle: "Levels", example: "Example", exIn: "Input:", exOut: "Output:", exWhy: "Explanation:", tocOpen: "Level index", basic: "basics", stageLearn: "Learn the category", stageLearnSub: "Small pieces: one idea each", stagePractice: "Category exercises", stagePracticeSub: "Combine the pieces to solve real problems", buildsTitle: "Pieces you combine here", usedInTitle: "This piece is used in", bigoTime: "Time", bigoSpace: "Memory", bigoTarget: "Target", bigoPerOp: "per operation",
    bigoOk: "Meets the target", bigoWorse: "Worse than the target: the big tests may time out",
    bigoBetter: "Better than the target", splitTip: "Drag to resize the test panel. Double-click to collapse or expand it.", bigoTip: "Automatic estimate from the code's structure (loops, recursion, calls). Click a line to jump to it.",
    bn_loop: "loop over the input", bn_log: "halves the problem (log n)", bn_amortized: "amortized: each element enters and leaves once",
    bn_hash: "hash table probe: O(1) on average", bn_cells: "BFS: each cell visited once", bn_qsort: "qsort: O(n log n)",
    bn_strlen: "strlen inside a loop walks the whole string every time", "bn_rec-tree": "recursion on a tree/list: each node once",
    "bn_rec-divide": "divide and conquer", "bn_rec-memo": "memoized recursion", "bn_rec-visit": "DFS marking visited: each node once",
    "bn_rec-exp": "branching recursion: grows exponentially", "bn_rec-parse": "recursive parser: each character consumed once", "bn_rec-linear": "linear recursion (one call per level)", bn_uf: "union-find with compression: ≈ O(1)",
    line: "line",
    exportProgress: "Export progress", importProgress: "Import progress", importDone: "Progress imported", importBad: "That file isn't a valid progress file.",
    savedHere: "Your progress is saved in this browser. Export it to take it elsewhere.",
    ccDownload: "Downloading the compiler", ccInit: "Preparing the environment…", ccOnce: "first time only", ccFail: "Couldn't load the compiler",
    courseDown: "Couldn't load the course. Reload the page.", backSite: "tanodev",
  },
};
// Static web build (build_web.py): no server; C compiles in the browser (web/runner.js).
const WEB = window.CPAT_WEB || null;
if (WEB) {
  T.es.n_memory = "El detector de memoria encontró un acceso inválido (fuera del bloque, use-after-free, doble free…). Mira la salida de error abajo.";
  T.en.n_memory = "The memory checker caught an invalid access (past the block, use-after-free, double free…). See the error output below.";
  T.es.n_abort = "El programa abortó: comportamiento indefinido (desbordamiento de entero, desplazamiento…) o abort(). Mira la salida de error abajo.";
  T.en.n_abort = "The program aborted: undefined behaviour (integer overflow, bad shift…) or abort(). See the error output below.";
}
let PRELUDES = {};
// Programming languages an exercise can be solved in. "c" is the exercise itself; the others come
// from ex.langs[l] (starter, tests, solution… and optionally a rewritten title/statement/hints).
const PLANG = {
  c:    { name: "C",      file: "solucion.c",    mode: "text/x-csrc",   info: "C11" },
  cpp:  { name: "C++",    file: "solucion.cpp",  mode: "text/x-c++src", info: "C++17" },
  py:   { name: "Python", file: "solucion.py",   mode: "python",        info: "Python 3" },
  java: { name: "Java",   file: "Solution.java", mode: "text/x-java",   info: "Java 17" },
};
const supports = (ex, l) => (l === "c" && !ex.only) || !!ex.langs?.[l];
const plangOf = (ex) => (supports(ex, S.settings.plang) ? S.settings.plang : ex.only || "c");
/** The exercise as seen in language l: the port's fields over the C ones. */
const exFor = (ex, l = plangOf(ex)) => (l === "c" || !ex.langs?.[l] ? ex : { ...ex, header: "", helpers: "", ...ex.langs[l] });
const codeKey = (ex, l) => (l === "c" ? ex.id : `${ex.id}@${l}`);
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const t = (k) => T[S.settings.lang][k] ?? k;
const L = (obj) => (obj && typeof obj === "object" ? obj[S.settings.lang] ?? obj.es : obj ?? "");

// ------------------------------------------------------------------ state
const DEFAULT = { xp: 0, streak: { count: 0, last: null }, days: {}, done: {}, code: {}, attempts: {}, hintsShown: {}, seen: {}, settings: { lang: "es", unlockAll: false, goal: 50, plang: "c" } };
let S = structuredClone(DEFAULT);
let TRACKS = [], TRACK = null, COURSE = [], FLAT = [], MAIN = [];
function setTrack(id) {
  const tr = TRACKS.find((x) => x.id === id) || TRACKS[0];
  if (TRACK === tr) return tr;
  TRACK = tr; COURSE = tr.units; FLAT = COURSE.flatMap((u) => u.exercises); MAIN = FLAT.filter((e) => !e.optional);
  S.settings.track = tr.id;
  return tr;
}
const trackOfEx = (id) => TRACKS.find((tr) => tr.units.some((u) => u.exercises.some((e) => e.id === id)));
const trackOfUnit = (id) => TRACKS.find((tr) => tr.units.some((u) => u.id === id));
const mapHref = () => (TRACK ? `#/t/${TRACK.id}` : "#/");
let saveTimer = null;

// Progress can come from localStorage, the server or an imported file, and parts of it
// end up in HTML: keep only well-typed values (numbers, known strings, plain ids).
const ID_RE = /^[\w-]{1,80}$/, CODE_RE = /^[\w-]{1,80}(@(cpp|py|java))?$/, DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const num = (v, max = 1e9) => (Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), max) : 0);
function idMap(o, val, re = ID_RE) {
  const out = {};
  if (o && typeof o === "object" && !Array.isArray(o))
    for (const [k, v] of Object.entries(o)) if (re.test(k)) { const x = val(v); if (x !== undefined) out[k] = x; }
  return out;
}
function mergeState(x) {
  const s = structuredClone(DEFAULT);
  if (!x || typeof x !== "object" || Array.isArray(x)) return s;
  s.xp = num(x.xp);
  if (x.streak && typeof x.streak === "object")
    s.streak = { count: num(x.streak.count, 1e5), last: DAY_RE.test(x.streak.last) ? x.streak.last : null };
  if (x.days && typeof x.days === "object")
    for (const [d, v] of Object.entries(x.days)) if (DAY_RE.test(d)) s.days[d] = num(v);
  s.done = idMap(x.done, (v) => (v && typeof v === "object" ? { at: num(v.at, 1e14), attempts: num(v.attempts, 1e6) } : undefined));
  s.code = idMap(x.code, (v) => (typeof v === "string" && v.length < 200000 ? v : undefined), CODE_RE);
  s.attempts = idMap(x.attempts, (v) => num(v, 1e6));
  s.hintsShown = idMap(x.hintsShown, (v) => num(v, 50));
  s.seen = idMap(x.seen, () => 1);
  const st = x.settings && typeof x.settings === "object" ? x.settings : {};
  s.settings.lang = st.lang === "en" ? "en" : "es";
  s.settings.unlockAll = st.unlockAll === true;
  s.settings.goal = [20, 50, 100, 200].includes(+st.goal) ? +st.goal : 50;
  if (st.theme === "dark" || st.theme === "light") s.settings.theme = st.theme;
  if (Object.hasOwn(PLANG, st.plang)) s.settings.plang = st.plang;
  if (typeof st.track === "string" && ID_RE.test(st.track)) s.settings.track = st.track;
  return s;
}
function save() {
  localStorage.setItem("patrones-state", JSON.stringify(S));
  if (WEB) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fetch("/api/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(S) }).catch(() => {}), 500);
}
const today = () => new Date().toLocaleDateString("sv");
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString("sv"); };
function streakNow() { return S.streak.last === today() || S.streak.last === yesterday() ? S.streak.count : 0; }
function awardXP(n) {
  S.xp += n;
  S.days[today()] = (S.days[today()] || 0) + n;
  if (S.streak.last !== today()) {
    S.streak.count = S.streak.last === yesterday() ? S.streak.count + 1 : 1;
    S.streak.last = today();
  }
  save(); renderStats();
}

// ------------------------------------------------------------------ course helpers
const unitOf = (ex) => COURSE.find((u) => u.exercises.includes(ex));
const isDone = (ex) => !!S.done[ex.id];
// Optional exercises ("optional": true, another way to solve the one before) never block:
// the unlock chain and the progress counts only use MAIN (the required ones).
const req = (list) => list.filter((e) => !e.optional);
let FRONTIER = -1;   // index in MAIN of the furthest solved exercise
const computeFrontier = () => (FRONTIER = MAIN.reduce((m, e, i) => (isDone(e) ? i : m), -1));
const isNew = (ex) => !!ex.added && !isDone(ex) && !S.seen[ex.id];
function isUnlocked(ex) {
  if (S.settings.unlockAll || isDone(ex)) return true;
  if (ex.optional) {   // open as soon as the required exercise it follows is open
    let j = FLAT.indexOf(ex);
    while (j >= 0 && FLAT[j].optional) j--;
    return j < 0 || isUnlocked(FLAT[j]);
  }
  const i = MAIN.indexOf(ex);
  return i <= FRONTIER + 1 || i <= 0 || isDone(MAIN[i - 1]);
}
const currentEx = () => MAIN.find((e, i) => i > FRONTIER && !isDone(e) && isUnlocked(e)) || MAIN.find((e) => !isDone(e) && isUnlocked(e)) || null;
const levelNo = (u) => COURSE.indexOf(u) + 1;
const xpOf = (ex) => ex.xp || ({ basic: 5, easy: 10, medium: 20, hard: 40 }[ex.difficulty] ?? 10);

// ------------------------------------------------------------------ markdown (small subset)
const KW = {
  c: "int long char bool void unsigned const static struct return for while if else break continue sizeof true false NULL double typedef define include do switch case float enum union short signed",
  cpp: "int long char bool void unsigned const static struct class return for while if else break continue sizeof true false nullptr double typedef do switch case auto using namespace template typename new delete public private vector string float short signed",
  java: "int long char boolean void byte short float double final static class interface return for while if else break continue true false null new do switch case public private protected this extends implements import var record enum throws throw try catch",
  py: "def class return for while if elif else break continue True False None import from as in not and or is lambda pass with yield try except raise global nonlocal assert del",
};
const KWS = Object.fromEntries(Object.entries(KW).map(([k, v]) => [k, new Set(v.split(" "))]));
function hlC(code, lang = "c") {
  const kws = KWS[lang] || KWS.c;
  const com = lang === "py" ? "#[^\\n]*" : "\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/";
  const str = lang === "py" ? "\"\"\"[\\s\\S]*?\"\"\"|\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])*'" : "\"(?:\\\\.|[^\"\\\\])*\"|'(?:\\\\.|[^'\\\\])'";
  const re = new RegExp(`(${com})|(${str})|\\b(\\d+[a-zA-Z]*)\\b|\\b([A-Za-z_]\\w*)\\b`, "g");
  let out = "", last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    if (m[1]) out += `<span class="c-com">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="c-str">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="c-num">${esc(m[3])}</span>`;
    else out += kws.has(m[4]) ? `<span class="c-kw">${m[4]}</span>` : esc(m[4]);
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
function inline(s) {
  return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
}
function md(src) {
  const lines = (src || "").split("\n"); let html = "", i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim(); const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      html += `<pre><code>${KWS[lang] ? hlC(buf.join("\n"), lang) : esc(buf.join("\n"))}</code></pre>`;
    } else if (/^#{2,3} /.test(line)) {
      const lvl = line.startsWith("### ") ? 3 : 2;
      html += `<h${lvl}>${inline(line.replace(/^#+ /, ""))}</h${lvl}>`; i++;
    } else if (/^- /.test(line)) {
      html += "<ul>"; while (i < lines.length && /^- /.test(lines[i])) html += `<li>${inline(lines[i++].slice(2))}</li>`; html += "</ul>";
    } else if (/^\d+\. /.test(line)) {
      html += "<ol>"; while (i < lines.length && /^\d+\. /.test(lines[i])) html += `<li>${inline(lines[i++].replace(/^\d+\. /, ""))}</li>`; html += "</ol>";
    } else if (!line.trim()) i++;
    else {
      const buf = []; while (i < lines.length && lines[i].trim() && !/^(```|#{2,3} |- |\d+\. )/.test(lines[i])) buf.push(lines[i++]);
      html += `<p>${inline(buf.join(" "))}</p>`;
    }
  }
  return html;
}

// ------------------------------------------------------------------ chrome
function renderStats() {
  $("#xp").textContent = S.xp;
  const st = streakNow();
  $("#streak").textContent = st;
  $("#stat-streak").classList.toggle("hot", S.streak.last === today());
  $("#stat-streak").title = t("streakTitle");
  const g = S.days[today()] || 0, goal = +S.settings.goal || 50;
  $("#goal-fg").style.strokeDashoffset = 94.25 * (1 - Math.min(1, g / goal));
  $("#goal-txt").textContent = g >= goal ? "✓" : g;
  $("#goal").title = `${t("goalTitle")}: ${g}/${goal} XP`;
  $("#lang").textContent = S.settings.lang.toUpperCase();
  const dark = document.documentElement.dataset.theme === "dark";
  $("#theme").textContent = dark ? "☀" : "☾";
  $("#theme").title = t(dark ? "lightMode" : "darkMode");
  $("#theme").setAttribute("aria-label", t(dark ? "lightMode" : "darkMode"));
  document.documentElement.lang = S.settings.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
}
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2600);
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div"); box.className = "confetti";
  const cols = ["#22A06B", "#F5A524", "#5B8DEF", "#E5484D", "#7B61FF", "#18203A"];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "vw"; p.style.background = cols[i % cols.length];
    p.style.animationDuration = 1.4 + Math.random() * 1.6 + "s"; p.style.animationDelay = Math.random() * 0.4 + "s";
    box.appendChild(p);
  }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3600);
}
const cellHTML = (val, cls = "") => `<span class="cell ${cls}"><span class="val">${val}</span><span class="nxt"></span></span>`;

// ------------------------------------------------------------------ map
const OFFSETS = [0, 70, 110, 70, 0, -70, -110, -70];
// ------------------------------------------------------------------ home: pick a track
function renderHome() {
  const prev = S.settings.track;
  const cards = TRACKS.map((tr) => {
    const flat = req(tr.units.flatMap((u) => u.exercises));
    const done = flat.filter(isDone).length, total = flat.length;
    const opt = tr.units.reduce((k, u) => k + u.exercises.filter((e) => e.optional).length, 0);
    setTrack(tr.id); computeFrontier();
    const next = currentEx();
    const pct = total ? Math.round((done / total) * 100) : 0;
    const unitsDone = tr.units.filter((u) => req(u.exercises).every(isDone)).length;
    return `<a class="track-card" href="#/t/${tr.id}" style="--unit:${tr.color}">
      <div class="track-icon">${cellHTML(esc(tr.icon || "{}"))}</div>
      <div class="track-body">
        <h2>${esc(L(tr.title))}</h2>
        <p>${esc(L(tr.sub))}</p>
        <div class="track-meta"><span>${tr.units.length} ${esc(t("levelsN"))}</span><span>${total} ${esc(t("exercisesN"))}</span>${opt ? `<span>+${opt} ${esc(t("optionalN"))}</span>` : ""}<span>${unitsDone}/${tr.units.length} ✓</span></div>
        <div class="track-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
        <div class="track-foot">
          <span class="track-next">${next ? `${esc(t("nextUp"))}: <b>${esc(L(next.title).replace(/^(Pieza|Piece): /, ""))}</b>` : esc(t("trackDone"))}</span>
          <span class="btn small">${esc(done ? t("continueBtn") : t("start"))} →</span>
        </div>
      </div></a>`;
  }).join("");
  setTrack(prev); S.settings.track = prev;
  $("#app").innerHTML = `<div class="home">
    <section class="home-hero"><h1>${esc(t("homeTitle"))}</h1><p>${esc(t("homeSub"))}</p></section>
    <div class="tracks">${cards}</div></div>`;
}

function renderMap() {
  computeFrontier();
  const total = MAIN.length, done = MAIN.filter(isDone).length;
  const cur = currentEx();
  let html = `<div class="map">
    <section class="hero">
      <div><a class="crumb" href="#/">← ${esc(t("tracksCrumb"))}</a><h1>${esc(L(TRACK.title))} <code>/* ${TRACK.only ? PLANG[TRACK.only].name : "C"} */</code></h1><p>${esc(L(TRACK.sub))}</p></div>
      <div class="hero-meter"><b>${done}/${total}</b>${esc(t("solved"))}</div>
    </section>`;
  COURSE.forEach((u, ui) => {
    const uReq = req(u.exercises), uDone = uReq.filter(isDone).length;
    const unlocked = u.exercises.some(isUnlocked);
    html += `<section class="unit ${unlocked ? "" : "locked"}" id="unit-${u.id}" style="--unit:${u.color}">
      <div class="unit-head">
        <div><div class="decl">struct ${t("level")}_${String(ui + 1).padStart(2, "0")} { ${esc(L(u.pattern))} }</div><h2>${esc(L(u.title))}</h2></div>
        <span class="unit-prog">${uDone}/${uReq.length}</span>
        <a class="btn small" href="#/theory/${u.id}">${esc(t("cheat"))}</a>
      </div>
      <div class="path" data-unit="${u.id}"><svg class="links" aria-hidden="true"></svg>`;
    const staged = u.exercises.some((e) => e.difficulty === "basic");
    let stage = null, num = 0;
    u.exercises.forEach((ex, i) => {
      const exStage = ex.difficulty === "basic" ? "learn" : "practice";
      if (staged && exStage !== stage) {
        stage = exStage; num = 0;
        const list = req(u.exercises.filter((e) => (e.difficulty === "basic") === (stage === "learn")));
        html += `<div class="stage stage-${stage}"><b>${esc(t(stage === "learn" ? "stageLearn" : "stagePractice"))}</b>
          <span>${esc(t(stage === "learn" ? "stageLearnSub" : "stagePracticeSub"))} · ${list.filter(isDone).length}/${list.length}</span></div>`;
      }
      if (!ex.optional) num++;
      const st = isDone(ex) ? "done" : isUnlocked(ex) ? (ex === cur ? "current" : "open") : "locked";
      const glyph = isDone(ex) ? "✓" : st === "locked" ? "∅" : ex.optional ? "+" : ex.difficulty === "hard" ? "★" : String(num);
      html += `<div class="node-row"><a class="node ${st}${ex.optional ? " opt" : ""}" data-ex="${ex.id}" href="#/ex/${ex.id}" style="left:calc(50% + ${OFFSETS[i % OFFSETS.length]}px)"
        aria-label="${esc(L(ex.title))}${st === "locked" ? " — " + esc(t("locked")) : ""}">
        ${ex === cur ? `<span class="you">${esc(t("you"))}</span>` : ""}
        ${cellHTML(glyph)}
        <span class="lbl">${isNew(ex) ? `<span class="new-badge">${esc(t("newEx"))}</span>` : ""}${ex.optional ? `<span class="opt-badge">${esc(t("optional"))}</span>` : ""}${esc(L(ex.title).replace(/^(Pieza|Piece): /, ""))}<small><span class="diff ${ex.difficulty}"></span>${ex.difficulty === "basic" ? t("basic") : ex.lc ? "LC " + ex.lc : t("original")}</small></span>
      </a></div>`;
    });
    html += `</div></section>`;
  });
  html += `<div class="null-end">NULL</div></div>`;
  html += tocHTML(cur);
  $("#app").innerHTML = html;
  initToc();
  document.querySelectorAll(".node.locked").forEach((n) => n.addEventListener("click", (e) => { e.preventDefault(); toast(t("locked")); }));
  requestAnimationFrame(drawLinks);
  if (cur) { const n = document.querySelector(`[data-ex="${cur.id}"]`); n && n.scrollIntoView({ block: "center", behavior: "instant" }); }
}
// Right-hand level index: jump to a level, see progress, follow where you are while scrolling.
let tocObserver = null;
function tocHTML(cur) {
  const items = COURSE.map((u, ui) => {
    const r = req(u.exercises), d = r.filter(isDone).length, n = r.length;
    const here = cur && unitOf(cur) === u, full = d === n;
    return `<li><button class="toc-item ${here ? "here" : ""} ${full ? "full" : ""}" data-unit="${u.id}" style="--unit:${u.color}">
      <span class="toc-no">${String(ui + 1).padStart(2, "0")}</span>
      <span class="toc-name">${esc(L(u.title))}</span>
      <span class="toc-prog">${full ? "✓" : `${d}/${n}`}</span>
      <i style="width:${(d / n) * 100}%"></i></button></li>`;
  }).join("");
  return `<button class="toc-fab" id="toc-fab" aria-label="${esc(t("tocOpen"))}" aria-expanded="false">☰</button>
    <nav class="toc" id="toc" aria-label="${esc(t("tocOpen"))}"><b>${esc(t("tocTitle"))}</b><ol>${items}</ol></nav>`;
}
function initToc() {
  const toc = $("#toc"), fab = $("#toc-fab");
  const close = () => { toc.classList.remove("open"); fab.setAttribute("aria-expanded", "false"); };
  fab.onclick = () => { const o = toc.classList.toggle("open"); fab.setAttribute("aria-expanded", String(o)); };
  toc.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); fab.focus(); } });
  toc.querySelectorAll(".toc-item").forEach((b) => (b.onclick = () => {
    document.getElementById("unit-" + b.dataset.unit).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    close();
  }));
  if (tocObserver) tocObserver.disconnect();
  tocObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      toc.querySelectorAll(".toc-item").forEach((b) => b.classList.toggle("active", "unit-" + b.dataset.unit === e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll(".unit").forEach((sec) => tocObserver.observe(sec));
}
function drawLinks() {
  document.querySelectorAll(".path").forEach((path) => {
    const svg = path.querySelector("svg"), box = path.getBoundingClientRect();
    const cells = [...path.querySelectorAll(".node .cell")];
    let d = "";
    for (let i = 0; i + 1 < cells.length; i++) {
      const a = cells[i].getBoundingClientRect(), b = cells[i + 1].getBoundingClientRect();
      const x1 = a.right - 11 - box.left, y1 = a.top + a.height / 2 - box.top;
      const x2 = b.left + b.width / 2 - box.left, y2 = b.top - box.top - 7;
      const off = cells[i + 1].closest(".node").classList.contains("locked");
      d += `<path class="${off ? "off" : ""}" d="M${x1},${y1} C${x1 + 60},${y1} ${x2},${y2 - 70} ${x2},${y2}"/>
            <polygon class="head ${off ? "off" : ""}" points="${x2 - 6},${y2 - 4} ${x2 + 6},${y2 - 4} ${x2},${y2 + 5}"/>`;
    }
    svg.innerHTML = d;
  });
}
addEventListener("resize", () => document.querySelector(".path") && drawLinks());

// ------------------------------------------------------------------ theory
function renderTheory(unitId, backTo) {
  const u = COURSE.find((x) => x.id === unitId);
  if (!u) return go(mapHref());
  if (backTo && !FLAT.some((e) => e.id === backTo)) backTo = null;   // comes from the URL: never trust it
  const back = backTo ? `#/ex/${backTo}` : mapHref();
  $("#app").innerHTML = `<div style="--unit:${u.color}">
    <div class="lesson-top"><a class="x-btn" href="${back}" aria-label="${esc(t("backMap"))}">✕</a></div>
    <article class="reading prose"><div class="eyebrow">${t("level")} ${levelNo(u)} · ${esc(L(u.pattern))}</div>${md(L(u.langs?.[S.settings.plang]?.theory ?? u.theory))}</article>
    <div class="footer-bar"><div class="footer-inner"><span></span>
      <a class="btn" href="${backTo ? back : "#/ex/" + (u.exercises.find((e) => !isDone(e)) || u.exercises[0]).id}">${esc(backTo ? t("backToEx") : t("start"))} →</a></div></div>
  </div>`;
}

// ------------------------------------------------------------------ exercise
let editor = null, running = false;
/** Language picker of the editor: only the languages this exercise (and its track) has. */
function langSelectHTML(ex, pl) {
  const opts = (TRACK.langs || ["c"]).filter((l) => supports(ex, l));
  if (opts.length < 2) return `<span>${esc(PLANG[pl].info)}</span>`;
  return `<select id="plang" aria-label="${esc(t("language"))}">${opts.map((l) => `<option value="${l}" ${l === pl ? "selected" : ""}>${esc(PLANG[l].name)}</option>`).join("")}</select>`;
}
function renderExercise(id) {
  const ex = FLAT.find((e) => e.id === id);
  if (!ex) return go(mapHref());
  computeFrontier();
  if (isNew(ex)) { S.seen[ex.id] = 1; save(); }
  if (!isUnlocked(ex)) { toast(t("locked")); return go(mapHref()); }
  const u = unitOf(ex), idx = u.exercises.indexOf(ex);
  const pl = plangOf(ex), vex = exFor(ex, pl);
  const pct = (req(u.exercises).filter(isDone).length / req(u.exercises).length) * 100;
  $("#app").innerHTML = `<div style="--unit:${u.color}">
    <div class="lesson-top"><a class="x-btn" href="${mapHref()}" aria-label="${esc(t("backMap"))}">✕</a><div class="bar"><i style="width:${pct}%"></i></div>
      <span class="chip">${t("level")} ${levelNo(u)} · ${idx + 1}/${u.exercises.length}</span></div>
    <div class="workspace">
      <section class="panel">
        <div class="tabs" role="tablist">
          <button class="tab" role="tab" data-tab="desc">${esc(t("statement"))}</button>
          <button class="tab" role="tab" data-tab="hints">${esc(t("hints"))}</button>
          <button class="tab" role="tab" data-tab="sol">${esc(t("solution"))}</button>
        </div>
        <div class="tab-body" id="tab-body"></div>
      </section>
      <section class="panel editor-panel">
        <div class="editor-head"><span class="file">${esc(PLANG[pl].file)}</span>${langSelectHTML(ex, pl)}<span class="spacer"></span>
          <a class="btn ghost small" href="#/theory/${u.id}/${ex.id}">${esc(t("cheat"))}</a>
          <button class="btn ghost small" id="reset">${esc(t("reset"))}</button></div>
        <div class="bigo" id="bigo" title="${esc(t("bigoTip"))}"></div>
        <div class="editor-wrap" id="editor-wrap"></div>
        <div class="split" id="split" role="separator" aria-orientation="horizontal" tabindex="0" title="${esc(t("splitTip"))}" aria-label="${esc(t("splitTip"))}"></div>
        <div class="results" id="results"></div>
        <div class="run-row"><span class="status" id="run-status">${S.attempts[ex.id] ? `${S.attempts[ex.id]} ${t("attempts")}` : ""}</span>
          <span id="next-slot"></span>
          <button class="btn" id="run">▶ ${esc(t("run"))} <kbd>${t("keysHint")}</kbd></button></div>
      </section>
    </div></div>`;

  const key = codeKey(ex, pl), code = S.code[key] ?? vex.starter;
  const wrap = $("#editor-wrap");
  if (window.CodeMirror) {
    editor = CodeMirror(wrap, { value: code, mode: PLANG[pl].mode, lineNumbers: true, indentUnit: 4, tabSize: 4, matchBrackets: true,
      autoCloseBrackets: true, styleActiveLine: true, extraKeys: { "Ctrl-Enter": () => run(ex), "Cmd-Enter": () => run(ex),
        Tab: (cm) => cm.somethingSelected() ? cm.indentSelection("add") : cm.replaceSelection("    ") } });
    editor.on("change", () => { S.code[key] = editor.getValue(); save(); scheduleBigO(ex); });
    setTimeout(() => editor.refresh(), 0);
  } else {
    const ta = document.createElement("textarea"); ta.value = code; ta.spellcheck = false; wrap.appendChild(ta);
    ta.addEventListener("input", () => { S.code[key] = ta.value; save(); scheduleBigO(ex); });
    ta.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") run(ex); });
    editor = { getValue: () => ta.value, setValue: (v) => (ta.value = v), addLineClass() {}, removeLineClass() {}, lineCount: () => 0, focus: () => ta.focus() };
  }
  $("#run").onclick = () => run(ex);
  $("#reset").onclick = () => { if (confirm(t("resetConfirm"))) { editor.setValue(vex.starter); delete S.code[key]; save(); } };
  const sel = $("#plang");
  if (sel) sel.onchange = () => { S.settings.plang = sel.value; save(); renderExercise(ex.id); };
  document.querySelectorAll(".tab").forEach((b) => (b.onclick = () => showTab(ex, b.dataset.tab)));
  initSplit();
  if (WEB) watchCompiler(pl);
  updateBigO(ex);
  showTab(ex, "desc");
  if (isDone(ex)) showNext(ex);
}
let bigoTimer = null;
function scheduleBigO(ex) { clearTimeout(bigoTimer); bigoTimer = setTimeout(() => updateBigO(ex), 350); }
function updateBigO(ex) {
  const box = $("#bigo");
  if (!box || !window.BigO) return;
  if (plangOf(ex) !== "c") { box.className = "bigo"; box.innerHTML = ""; return; }   // the estimator reads C
  let r = null;
  try { r = BigO.analyze(editor.getValue(), BigO.entries(ex.starter)); } catch (e) { r = null; }
  if (!r) { box.innerHTML = ""; return; }
  const entries = BigO.entries(ex.starter).length;
  let state = "", verdict = "";
  const hasTarget = ex.target && ex.target !== "-";
  if (hasTarget) {
    const c = BigO.cmp(r.time, BigO.parse(ex.target));
    state = c > 0 ? "worse" : c < 0 ? "better" : "ok";
    verdict = t(c > 0 ? "bigoWorse" : c < 0 ? "bigoBetter" : "bigoOk");
  }
  const notes = r.notes.filter((n) => T.es["bn_" + n.txt]).slice(0, 6)
    .map((n) => `<button class="bigo-note" data-line="${n.line}">${esc(t("line"))} ${n.line}: ${esc(t("bn_" + n.txt))}</button>`).join("");
  box.className = "bigo " + state;
  box.innerHTML = `<details><summary>
      <span class="bigo-chip"><b>${esc(t("bigoTime"))}</b> ${esc(r.timeText)}</span>
      <span class="bigo-chip"><b>${esc(t("bigoSpace"))}</b> ${esc(r.spaceText)}</span>
      ${hasTarget ? `<span class="bigo-chip target"><b>${esc(t("bigoTarget"))}</b> ${esc(ex.target)}${entries > 2 ? " " + esc(t("bigoPerOp")) : ""}</span><span class="bigo-verdict">${esc(verdict)}</span>` : ""}
    </summary><div class="bigo-notes">${notes || ""}</div></details>`;
  box.querySelectorAll(".bigo-note").forEach((b) => (b.onclick = () => {
    const ln = +b.dataset.line - 1; editor.focus && editor.focus();
    if (editor.setCursor) { editor.setCursor({ line: ln, ch: 0 }); editor.addLineClass(ln, "background", "err-line"); setTimeout(() => editor.removeLineClass(ln, "background", "err-line"), 900); }
  }));
}
function piecesHTML(ex) {
  const chip = (e) => `<a class="piece ${isDone(e) ? "done" : ""}" href="#/ex/${e.id}">${isDone(e) ? "✓" : "○"} ${esc(L(e.title).replace(/^(Pieza|Piece): /, ""))}</a>`;
  const byId = (id) => FLAT.find((e) => e.id === id);
  if (ex.builds && ex.builds.length) {
    const ps = ex.builds.map(byId).filter(Boolean);
    return `<div class="pieces"><b>🧩 ${esc(t("buildsTitle"))}</b>${ps.map(chip).join("")}</div>`;
  }
  if (ex.difficulty === "basic") {
    const users = FLAT.filter((e) => (e.builds || []).includes(ex.id) && e.difficulty !== "basic");
    if (users.length) return `<div class="pieces"><b>→ ${esc(t("usedInTitle"))}</b>${users.slice(0, 6).map(chip).join("")}</div>`;
  }
  return "";
}
// LeetCode-style "Example N" blocks: Input / Output / Explanation.
function examplesHTML(ex) {
  return (ex.examples || []).map((e, i) => `<div class="example"><h3>${esc(t("example"))} ${i + 1}:</h3>
    <div class="ex-box"><div class="ex-row"><b>${esc(t("exIn"))}</b> <code>${esc(e.in)}</code></div>
    <div class="ex-row"><b>${esc(t("exOut"))}</b> <code>${esc(e.out)}</code></div>
    ${e.why ? `<div class="ex-row why"><b>${esc(t("exWhy"))}</b> <span>${inline(L(e.why))}</span></div>` : ""}</div></div>`).join("");
}
function showTab(ex, tab) {
  document.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  const body = $("#tab-body"), u = unitOf(ex), pl = plangOf(ex), orig = ex;
  ex = exFor(ex, pl);
  if (tab === "desc") {
    body.innerHTML = `<h1>${esc(L(ex.title))}</h1>
      <div class="meta-row"><span class="chip"><span class="diff ${ex.difficulty}"></span>${t(ex.difficulty)}</span>
        ${ex.url ? `<a class="chip" href="${esc(ex.url)}" target="_blank" rel="noopener">LeetCode ${ex.lc} ↗</a>` : `<span class="chip">${t("original")}</span>`}
        <span class="chip">+${xpOf(ex)} XP</span></div>
      ${piecesHTML(ex)}
      <div class="desc prose">${md(L(ex.desc))}</div>
      <div class="examples prose">${examplesHTML(ex)}</div>
      ${isDone(ex) && ex.signal ? `<h3 class="prose">${esc(t("signalTitle"))}</h3><div class="signal"><b>${esc(t("patternOf"))}: ${esc(L(ex.pattern || u.pattern))}.</b> ${inline(L(ex.signal))}</div>` : ""}`;
  } else if (tab === "hints") {
    const hints = L(ex.hints) || [], shown = S.hintsShown[ex.id] || 0;
    body.innerHTML = hints.slice(0, shown).map((h, i) => `<div class="hint"><b>${t("hint")} ${i + 1}/${hints.length}</b>${inline(h)}</div>`).join("") +
      (shown < hints.length ? `<button class="btn ghost small" id="more-hint">💡 ${esc(t("showHint"))} (${shown + 1}/${hints.length})</button>` : `<p>${esc(t("noMoreHints"))}</p>`);
    const b = $("#more-hint"); if (b) b.onclick = () => { S.hintsShown[ex.id] = shown + 1; save(); showTab(orig, "hints"); };
  } else {
    const can = isDone(ex) || (S.attempts[ex.id] || 0) >= 3;
    body.innerHTML = can ? `<p>${esc(t("solutionWarn"))}</p><button class="btn ghost small" id="show-sol">${esc(t("showSolution"))}</button><div id="sol"></div>` : `<p>🔒 ${esc(t("solutionLocked"))}</p>`;
    const b = $("#show-sol");
    if (b) b.onclick = async () => {
      const r = WEB ? { solution: ex.solution } : await fetch(`/api/solution/${ex.id}?lang=${pl}`).then((r) => r.json());
      $("#sol").innerHTML = `<div class="prose"><pre><code>${hlC(r.solution || "", pl)}</code></pre></div>`; b.remove();
    };
  }
}
let markedLines = [];
// Resizable test panel: height (px) persisted as a UI preference, separate from progress.
const SPLIT_KEY = "patrones-results-h", SPLIT_MIN = 44;
function initSplit() {
  const h = $("#split"), res = $("#results"), panel = h.closest(".panel");
  const maxH = () => Math.max(SPLIT_MIN, panel.clientHeight - 160);
  const apply = (px, keep = true) => {
    px = Math.round(Math.min(maxH(), Math.max(SPLIT_MIN, px)));
    res.style.height = px + "px"; res.style.maxHeight = "none";
    if (keep) localStorage.setItem(SPLIT_KEY, px);
    if (editor && editor.refresh) editor.refresh();
  };
  const saved = +localStorage.getItem(SPLIT_KEY);
  if (saved) apply(saved, false);
  const ROOMY = 120; let last = saved > ROOMY ? saved : 260;
  h.addEventListener("pointerdown", (e) => {
    e.preventDefault(); h.setPointerCapture(e.pointerId); h.classList.add("dragging");
    const y0 = e.clientY, h0 = res.offsetHeight;
    const move = (ev) => apply(h0 - (ev.clientY - y0));
    const up = () => { h.classList.remove("dragging"); h.removeEventListener("pointermove", move); h.removeEventListener("pointerup", up);
      if (res.offsetHeight > ROOMY) last = res.offsetHeight; };
    h.addEventListener("pointermove", move); h.addEventListener("pointerup", up);
  });
  h.addEventListener("dblclick", () => {
    if (res.offsetHeight > SPLIT_MIN + 4) { if (res.offsetHeight > ROOMY) last = res.offsetHeight; apply(SPLIT_MIN); } else apply(last);
  });
  h.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 80 : 24;
    if (e.key === "ArrowUp") { e.preventDefault(); apply(res.offsetHeight + step); }
    else if (e.key === "ArrowDown") { e.preventDefault(); apply(res.offsetHeight - step); }
    else if (e.key === "Enter") { e.preventDefault(); h.dispatchEvent(new Event("dblclick")); }
  });
}

async function run(orig) {
  if (running) return;
  running = true;
  const pl = plangOf(orig), ex = exFor(orig, pl);
  const btn = $("#run"), status = $("#run-status"), res = $("#results");
  btn.disabled = true; status.textContent = t("running");
  if (WEB && !CRunner.ready(pl)) {
    const off = CRunner.onProgress((p, name) => { if (name !== CRunner.engine(pl)) return; if (p.phase === "download") status.textContent = `${t("ccDownload")} · ${Math.round((100 * p.done) / p.total)}%`; else if (p.phase === "init") status.textContent = t("ccInit"); else status.textContent = t("running"); });
    CRunner.prefetch(pl);
    var stopWatch = off;
  }
  markedLines.forEach((l) => editor.removeLineClass(l, "background", "err-line")); markedLines = [];
  let r;
  try {
    r = WEB ? await CRunner.run(ex, editor.getValue(), PRELUDES, pl)
      : await fetch("/api/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: ex.id, code: editor.getValue(), lang: pl }) }).then((x) => x.json());
  } catch { r = null; }
  running = false; btn.disabled = false;
  if (typeof stopWatch === "function") stopWatch();
  if (!r) { status.textContent = ""; res.innerHTML = `<div class="compile-err">${esc(t(WEB ? "ccFail" : "serverDown"))}</div>`; return; }
  S.attempts[ex.id] = (S.attempts[ex.id] || 0) + 1;
  status.textContent = `${S.attempts[ex.id]} ${t("attempts")}`;
  if (r.error) { res.innerHTML = `<div class="compile-err">${esc(r.error)}</div>`; return; }
  if (!r.ok) {
    const tip = /tests\.(?:cpp?|java):\d+/.test(r.compiler) && !/(?:solucion\.cpp?:\d+:\d+: error|Solution\.java:\d+)/.test(r.compiler) ? `<span class="tip">${esc(t("tipSignature"))}</span>` : "";
    res.innerHTML = `<div class="res-sum ko">✕ ${esc(t("compileError"))}</div><div class="compile-err">${tip}${esc(r.compiler)}</div>`;
    for (const m of r.compiler.matchAll(/(?:solucion\.cpp?:(\d+):\d+: error|Solution\.java:(\d+): error|solucion\.py", line (\d+))/g)) {
      const ln = +(m[1] || m[2] || m[3]) - 1; if (ln >= 0 && ln < editor.lineCount()) { editor.addLineClass(ln, "background", "err-line"); markedLines.push(ln); }
    }
    save(); return;
  }
  let html = `<div class="res-sum ${r.solved ? "ok" : "ko"}">${r.solved ? "✓ " + esc(t("allPass")) : `✕ ${r.passed}/${r.total} ${esc(t("someFail"))}`}</div>`;
  for (const tc of r.tests) {
    const pass = tc.status === "pass";
    const det = tc.details.map((d) => `<dl class="t-detail"><dt>${t("expr")}</dt><dd>${esc(d.expr)}</dd><dt>${t("expected")}</dt><dd class="exp">${esc(d.expected)}</dd><dt>${t("got")}</dt><dd class="got">${esc(d.got)}</dd></dl>`).join("");
    const note = !pass && tc.status !== "fail" ? `<div class="t-note">${esc(t("n_" + tc.status))}</div>` : "";
    const out = tc.output ? `<div class="t-out">${esc(tc.output.slice(0, 2000))}</div>` : "";
    html += `<details class="t-row" ${!pass ? "open" : ""}><summary><span class="t-badge ${pass ? "pass" : "bad"}">${t("st_" + tc.status)}</span><span>${esc(tc.name)}</span><span class="t-ms">${tc.ms} ms</span></summary>${det}${note}${out}</details>`;
  }
  if (r.stderr && !r.solved) html += `<details class="t-row"><summary><span class="t-badge bad">stderr</span><span>${esc(t("stderr"))}</span></summary><div class="t-out">${esc(r.stderr)}</div></details>`;
  res.innerHTML = html;
  if (r.solved && !isDone(ex)) {
    S.done[ex.id] = { at: Date.now(), attempts: S.attempts[ex.id] };   // solved in any language counts
    awardXP(xpOf(ex) + (S.attempts[ex.id] === 1 ? 5 : 0));
    confetti();
    showTab(orig, "desc");
    const u = unitOf(orig);
    if (!ex.optional && req(u.exercises).every(isDone)) return go(`#/done/${ex.id}`);
    toast(`${t("exDone")} +${xpOf(ex) + (S.attempts[ex.id] === 1 ? 5 : 0)} XP`);
    showNext(orig);
  } else save();
}
function nextOf(ex) { const i = FLAT.indexOf(ex); return FLAT[i + 1] || null; }
function showNext(ex) {
  const n = nextOf(ex);
  $("#next-slot").innerHTML = n ? `<a class="btn ghost small" href="#/ex/${n.id}">${esc(t("next"))} →</a>` : "";
}
function renderDone(id) {
  const ex = FLAT.find((e) => e.id === id); if (!ex) return go(mapHref());
  const u = unitOf(ex), n = nextOf(ex);
  const xp = u.exercises.reduce((a, e) => a + xpOf(e), 0);
  const first = u.exercises.filter((e) => S.done[e.id]?.attempts === 1).length;
  $("#app").innerHTML = `<div class="done-screen" style="--unit:${u.color}">
    <div class="big-cell">${cellHTML("✓")}</div>
    <div class="eyebrow">${t("level")} ${levelNo(u)} · ${esc(L(u.pattern))}</div>
    <h2>${esc(t("levelDone"))}</h2>
    <div class="reward"><div><b>${xp}</b><span>${t("xpEarned")}</span></div><div><b>${first}/${u.exercises.length}</b><span>${t("firstTry")}</span></div><div><b>🔥 ${streakNow()}</b><span>${t("streakDays")}</span></div></div>
    <div>${n ? `<a class="btn" href="#/ex/${n.id}">${esc(t("nextLevel"))} →</a>` : `<a class="btn" href="${mapHref()}">${esc(t("backMap"))}</a>`}</div>
  </div>`;
  confetti();
}

// ------------------------------------------------------------------ router
// Local server: hash routes (#/ex/id). Web build: real paths under WEB.base (/c-course/ex/id);
// templates keep writing "#/…" links and linkify() turns them into paths.
const routePath = () => (WEB ? decodeURIComponent(location.pathname.slice(WEB.base.length)) : location.hash.replace(/^#\/?/, ""));
function go(h) {
  if (!WEB) { location.hash = h; return; }
  history.pushState(null, "", WEB.base + h.replace(/^#?\/?/, ""));
  route();
}
function linkify(root = document.body) {
  root.querySelectorAll('a[href^="#/"]').forEach((a) => a.setAttribute("href", WEB.base + a.getAttribute("href").slice(2)));
}
function initWebRouter() {
  const q = new URLSearchParams(location.search).get("r");   // deep link bounced through /404.html
  if (q !== null) history.replaceState(null, "", WEB.base + q.replace(/^\/+/, "") + location.hash);
  else if (location.hash.startsWith("#/")) history.replaceState(null, "", WEB.base + location.hash.slice(2));
  linkify();
  new MutationObserver(() => linkify()).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.target || a.origin !== location.origin || !a.pathname.startsWith(WEB.base)) return;
    e.preventDefault();
    go(a.pathname.slice(WEB.base.length));
  });
  addEventListener("popstate", route);
}
// Compiler download progress, shown in the run row until clang is ready.
let unwatch = null;
function watchCompiler(pl = "c") {
  if (!navigator.connection?.saveData) CRunner.prefetch(pl);
  if (unwatch) unwatch();
  const show = (p, name) => {
    const st = $("#run-status");
    if (!st || running || (name && name !== CRunner.engine(pl))) return;
    if (p.phase === "download") st.textContent = `${t("ccDownload")} · ${(p.done / 1048576).toFixed(0)}/${(p.total / 1048576).toFixed(0)} MB (${t("ccOnce")})`;
    else if (p.phase === "init") st.textContent = t("ccInit");
    else if (p.phase === "error") st.textContent = t("ccFail");
    else if (p.phase === "ready" && /MB|…/.test(st.textContent)) st.textContent = "";
  };
  unwatch = CRunner.onProgress(show);
  show(CRunner.progress(pl));
}
function route() {
  const h = routePath().split("/");
  window.scrollTo(0, 0);
  if ((h[0] === "ex" || h[0] === "done") && h[1]) { const tr = trackOfEx(h[1]); if (tr) setTrack(tr.id); }
  if (h[0] === "theory" && h[1]) { const tr = trackOfUnit(h[1]); if (tr) setTrack(tr.id); }
  if (h[0] === "ex" && h[1]) return renderExercise(h[1]);
  if (h[0] === "theory" && h[1]) return renderTheory(h[1], h[2]);
  if (h[0] === "done" && h[1]) return renderDone(h[1]);
  if (h[0] === "t" && h[1] && TRACKS.some((x) => x.id === h[1])) { setTrack(h[1]); return renderMap(); }
  renderHome();
}

// ------------------------------------------------------------------ boot
async function boot() {
  $("#app").innerHTML = `<div class="loading">compilando el mapa…</div>`;
  try { S = mergeState(JSON.parse(localStorage.getItem("patrones-state") || "null")); } catch {}
  if (WEB) {
    if (!localStorage.getItem("patrones-state")) {   // first visit: the portfolio's language, or the browser's
      const l = localStorage.getItem("lang") || (navigator.language || "").slice(0, 2);
      S.settings.lang = l === "en" ? "en" : "es";
    }
    try {
      const data = await fetch("course.json").then((r) => r.json());
      PRELUDES = data.preludes;
      TRACKS = data.tracks.sort((a, b) => (a.order ?? 9) - (b.order ?? 9));
    } catch { $("#app").innerHTML = `<div class="loading">${esc(T.es.courseDown)}<br>${esc(T.en.courseDown)}</div>`; return; }
    initWebRouter();
  } else try {
    const [course, remote] = await Promise.all([fetch("/api/course").then((r) => r.json()), fetch("/api/state").then((r) => r.json())]);
    TRACKS = course.sort((a, b) => (a.order ?? 9) - (b.order ?? 9));
    if (remote && remote.xp !== undefined && (remote.xp >= S.xp)) S = mergeState(remote);
  } catch { $("#app").innerHTML = `<div class="loading">${esc(T.es.serverDown)}<br>${esc(T.en.serverDown)}</div>`; return; }
  setTrack(S.settings.track);
  if (S.settings.theme && !localStorage.getItem("patrones-theme")) {
    document.documentElement.dataset.theme = S.settings.theme;
    localStorage.setItem("patrones-theme", S.settings.theme);
  }
  $("#theme").onclick = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("patrones-theme", next);
    S.settings.theme = next; save(); renderStats();
    if (document.querySelector(".path")) drawLinks();
  };
  $("#lang").onclick = () => {
    S.settings.lang = S.settings.lang === "es" ? "en" : "es";
    if (WEB) localStorage.setItem("lang", S.settings.lang);   // same key as the portfolio
    save(); renderStats(); route();
  };
  const dlg = $("#settings");
  $("#settings-btn").onclick = () => { $("#opt-unlock").checked = S.settings.unlockAll; $("#opt-goal").value = S.settings.goal; dlg.showModal(); };
  $("#opt-unlock").onchange = (e) => { S.settings.unlockAll = e.target.checked; save(); route(); };
  $("#opt-goal").onchange = (e) => { S.settings.goal = +e.target.value; save(); renderStats(); };
  $("#opt-reset").onclick = () => { if (confirm(t("resetProgressConfirm"))) { const lang = S.settings.lang; S = structuredClone(DEFAULT); S.settings.lang = lang; save(); dlg.close(); renderStats(); go("#/"); route(); } };
  $("#opt-export").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: "application/json" }));
    a.download = `patrones-c-progreso-${today()}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("#opt-import").onclick = () => $("#opt-file").click();
  $("#opt-file").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    if (f.size > 20 * 1048576) return toast(t("importBad"));
    try {
      const x = JSON.parse(await f.text());
      if (!x || typeof x !== "object" || typeof x.done !== "object") throw 0;
      S = mergeState(x); save();
      if (!WEB) fetch("/api/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(S) }).catch(() => {});
      dlg.close(); renderStats(); route(); toast(t("importDone"));
    } catch { toast(t("importBad")); }
  };
  $("#opt-saved").hidden = !WEB;
  $("#site-link").hidden = !WEB;
  if (!WEB) addEventListener("hashchange", route);
  renderStats(); route();
}
boot();
