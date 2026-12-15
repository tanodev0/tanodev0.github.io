// Traducción ES/EN. El español se lee del propio HTML al arrancar, así que
// solo hay una copia de cada texto en español; aquí vive el inglés.
//   data-i18n="clave"               → innerHTML del elemento
//   data-i18n-attr="alt:clave;..."  → atributos

const CODE = ' <span aria-hidden="true">↗</span>';
const CHAIR = '<a href="https://cate-atalanta.web.uah.es/">UAH-Atalanta Chair in Cybersecurity and Cyberintelligence</a>';

export const EN = {
  "doc.title": "TanoDev — offensive security and low-level software",
  "doc.description": "TanoDev's portfolio: cybersecurity at the UAH-Atalanta Chair, red team, bug bounty and software in C, Python and 3D graphics. Computer Engineering at the University of Alcalá.",

  "intro.ok": "Contribution sent to NASA · under review",
  "intro.skip": "click or press any key to skip",
  "skip": "Skip to content",
  "bar.home": "TanoDev, home",
  "bar.sections": "Sections",
  "bar.lang": "Language",
  "nav.work": "Work",
  "nav.security": "Security",
  "nav.contact": "Contact",

  "hero.eyebrow": "Computer Engineering · University of Alcalá · Madrid",
  "hero.l1": "I break",
  "hero.l2": "systems.",
  "hero.l3": "I build new ones.",
  "hero.lede": `I work at the ${CHAIR}. Red team, bug bounty and vulnerability disclosure programs. In my spare time I write software close to the hardware: raytracing in C, 3D without shaders and a piano roll for macOS.`,
  "probe.state": "state",
  "probe.tri": "triangle",
  "probe.hit": "hit",
  "probe.dist": "distance",
  "probe.hint": "Move the cursor over the mesh",
  "probe.searching": "searching",
  "probe.impact": "hit",

  "code": `Code${CODE}`,

  "musamy.eyebrow": "Featured project · Python · macOS",
  "musamy.lede": "A vertical piano roll. Open a <code>.mid</code> and the notes fall onto an 88-key keyboard while they play in real time with FluidSynth.",
  "musamy.alt": "Musamy showing four instruments as coloured bars falling onto a piano keyboard.",
  "musamy.f1": "<strong>Mute instruments.</strong> Drop the cello and keep the rest, or change the instrument of each track.",
  "musamy.f2": "<strong>Plug in your MIDI piano.</strong> What you play rises in orange from the keyboard, sustain pedal included.",
  "musamy.f3": "<strong>Record on top.</strong> Each take shows up as a new track you can edit.",
  "musamy.f4": "<strong>Edit and save.</strong> Move, stretch, add and delete notes, undo, and export the result as <code>.mid</code> or PNG.",
  "musamy.f5": "<strong>Turn songs into MIDI.</strong> Paste a YouTube, Spotify or SoundCloud link, or drop an mp3, and Muscriptor transcribes it, with the dynamics of every note.",
  "musamy.packaging": "Packaging",
  "musamy.packaging.dd": "PyInstaller → <code>Musamy.app</code> with the sound bank inside",
  "musamy.demo.dd": "Your real Python code, running on Pyodide",
  "musamy.btn": "Run Musamy in the browser",

  "sdl.eyebrow": "C · library",
  "sdl.lede": "Draw 3D in SDL3 without writing a shader. Describe the scene in 3D and draw it with the <code>SDL_Renderer</code> you already use.",
  "sdl.alt": "SDL3_r3d solar system example: the sun and four planets with their orbits and labels.",
  "sdl.f1": "<strong>3D math on the CPU.</strong> View and perspective matrices, near-plane clipping, lighting and depth sorting.",
  "sdl.f2": "<strong>Any backend.</strong> Draws with <code>SDL_RenderGeometry</code> and <code>SDL_RenderLine</code>, software renderer included.",
  "sdl.f3": "<strong>Picking.</strong> Knows which object is under the mouse.",
  "sdl.f4": "<strong>Six examples.</strong> Solar system, meshes, function plots, cubes, custom meshes and axes.",
  "sdl.license": "License",
  "sdl.license.dd": "zlib, with CI on GitHub Actions",
  "sdl.demo.dd": "All 6 examples compiled to WebAssembly with Emscripten",
  "sdl.btn": "Try all 6 examples",

  "ray.eyebrow": "C · simulation",
  "ray.lede": "A light source casts rays in every direction and an object blocks them. The shadow falls out of the geometry.",
  "ray.alt": "2D raytracing: a white light source casts yellow rays and a red circle casts its shadow.",
  "ray.f1": "<strong>Move the light.</strong> Drag it with the mouse and the shadow follows.",
  "ray.f2": "<strong>More or fewer rays.</strong> The arrow keys change the ray count in steps of 10.",
  "ray.f3": "<strong>Pixel by pixel.</strong> Everything is painted by hand on an SDL2 surface.",
  "ray.demo.dd": "The original <code>main.c</code>, unchanged, compiled to WebAssembly",
  "ray.btn": "Try the demo",

  "java.eyebrow": "Java · compilers",
  "java.lede": "Lexer, interpreter and assembly generator for <code>.ahm</code>, a small language built from scratch.",
  "java.alt": "JavaCompiler demo: an .ahm program on the left; on the right, its output, the lexer tokens and the generated assembly.",
  "java.f1": "<strong>Lexer.</strong> Turns source code into tokens.",
  "java.f2": "<strong>Interpreter.</strong> Runs variables, arithmetic, <code>print</code> and <code>return</code>.",
  "java.f3": "<strong>Assembler.</strong> Translates the program into x86 assembly.",
  "java.stack.dd": "Java, no dependencies",
  "java.demo.dd": "Your real bytecode, running on CheerpJ",
  "java.btn": "Write and run .ahm",

  "sprout.lede": "Creates a ready-to-run project with one command, in any of 47 languages, and opens it in your editor.",
  "sprout.alt": "sprout terminal creating Python, Rust and JavaScript projects, with the generated file tree on the right.",
  "sprout.f1": "<strong>47 languages.</strong> A minimal template per language, ready to run.",
  "sprout.f2": "<strong>Git included.</strong> A repository and the language's <code>.gitignore</code> from the start.",
  "sprout.f3": "<strong>Cross-platform.</strong> Bash and PowerShell versions.",
  "sprout.demo.dd": "Simulation using the real templates extracted from the script",
  "sprout.btn": "Try it in the terminal",

  "nav.course": "Code Dojo",
  "course.eyebrow": "Interactive course · C · C++ · Python · Java",
  "course.title": "Code Dojo",
  "course.lede": "Learn to code and get ready for technical interviews in the language you choose. 566 exercises with tests that run in your browser, nothing to install.",
  "course.alt": "The Two Sum exercise in Code Dojo: the problem and its examples on the left; on the right, the solution with every test passing.",
  "course.f1": "<strong>Interview patterns.</strong> 17 levels and 218 exercises, 141 from LeetCode: two pointers, sliding window, graphs, dynamic programming…",
  "course.f2": "<strong>C in depth.</strong> Pointers, dynamic memory, structs, bits and macros across 89 exercises.",
  "course.f5": "<strong>Algorithms.</strong> Sorting, searching, backtracking, greedy, dynamic programming, graphs and strings across 118 exercises, many solved several ways.",
  "course.f6": "<strong>Data structures.</strong> Vectors, lists, stacks, queues, hash tables, trees, AVL, heaps, tries and graphs, from scratch in 105 exercises.",
  "course.f7": "<strong>Your language.</strong> Patterns, algorithms and data structures can be solved in C, C++, Python or Java: switch language in the editor and your progress is the same.",
  "course.f3": "<strong>42 Common Core.</strong> Libft, ft_printf, get_next_line and push_swap, with their tests.",
  "course.f4": "<strong>Catches your memory bugs.</strong> Writes past a block, use-after-free, leaks and integer overflow, like a sanitizer.",
  "course.stack.dd": "clang 22 and Pyodide on WebAssembly, Java on CheerpJ, no server",
  "course.progress": "Progress",
  "course.progress.dd": "Saved in your browser, no accounts. You can export and import it.",
  "course.pl": "Languages",
  "course.pl.dd": "C · C++ · Python · Java",
  "course.lang": "Interface",
  "course.lang.dd": "Spanish and English",
  "course.btn": 'Start the course <span aria-hidden="true">→</span>',

  "forks": 'Contributions to NASA open-source projects, under review: <a href="https://github.com/nasa/kms/pull/122">kms #122</a>, <a href="https://github.com/nasa/condor/pull/52">condor #52</a> and <a href="https://github.com/nasa/doi-trace/pull/1">doi-trace #1</a>.',

  "sec.big": "I look for the flaw before someone who shouldn't finds it.",
  "sec.work": `I work at the ${CHAIR}, on the University of Alcalá's Torrejón de Ardoz campus.`,
  "sec.l1": "<span>Red team</span>Authorised offensive exercises against infrastructure and applications.",
  "sec.l2": "<span>Bug bounty</span>Vulnerabilities reported to public reward programs.",
  "sec.l3": "<span>VDP</span>Responsible disclosure with teams that don't offer rewards.",

  "contact.meta": "Madrid, Spain · Built with Three.js and GSAP, served from GitHub Pages",

  "demo.open": "Open in new tab ↗",
  "demo.close": "Close ✕",
  "demo.close.label": "Close demo",
  "demo.frame": "Interactive demo",
};

// Textos que solo existen en JS (el resto del español sale del HTML).
const ES = { "probe.searching": "buscando", "probe.impact": "impacto" };

export let lang = "es";
const listeners = new Set();

export const t = (key) => (lang === "en" ? EN[key] : undefined) ?? ES[key] ?? key;
export const onLangChange = (fn) => listeners.add(fn);

/** Lee el español del HTML. Hay que llamarlo antes del primer cambio. */
export function initI18n() {
  ES["doc.title"] = document.title;
  ES["doc.description"] = document.querySelector('meta[name="description"]').content;
  document.querySelectorAll("[data-i18n]").forEach((el) => { ES[el.dataset.i18n] = el.innerHTML; });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    for (const [attr, key] of pairs(el)) ES[key] = el.getAttribute(attr);
  });
}

export function setLang(next) {
  lang = next;
  document.documentElement.lang = next;
  document.title = t("doc.title");
  document.querySelector('meta[name="description"]').content = t("doc.description");
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    for (const [attr, key] of pairs(el)) el.setAttribute(attr, t(key));
  });
  localStorage.setItem("lang", next);
  listeners.forEach((fn) => fn(next));
}

/** Idioma guardado o, la primera vez, el del navegador. */
export const preferredLang = () =>
  localStorage.getItem("lang") ?? (navigator.language?.toLowerCase().startsWith("es") ? "es" : "en");

const pairs = (el) => el.dataset.i18nAttr.split(";").map((p) => p.split(":"));
