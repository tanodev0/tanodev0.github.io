import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

/*
  Transición de idioma a pantalla completa: un avión cruza de Madrid a Londres
  (o al revés) sobre una Tierra dibujada mal a propósito. Los contornos
  "hierven" como en la animación a mano: cada forma tiene tres versiones con
  temblor distinto que se alternan. El idioma de la página cambia por debajo
  mientras el globo tapa la pantalla.
*/

const CITIES = {
  es: { code: "MAD", name: "Madrid", x: 700, y: 505 },
  en: { code: "LHR", name: "London", x: 862, y: 318 },
};

const GLOBE = { cx: 800, cy: 470, r: 330 };

// Continentes como polígonos toscos (coordenadas del viewBox 1600×900).
const LAND = {
  iberia:  [[618,452],[662,430],[712,438],[760,448],[786,470],[772,512],[760,552],[716,572],[672,566],[640,548],[628,510],[606,486]],
  france:  [[770,442],[790,404],[818,386],[858,378],[900,392],[930,420],[920,456],[890,470],[846,466],[804,470],[784,460]],
  europe:  [[900,392],[940,350],[990,330],[1050,330],[1110,350],[1140,400],[1150,470],[1120,520],[1060,520],[1000,500],[960,486],[930,456],[930,420]],
  italy:   [[946,486],[970,510],[992,546],[1012,580],[996,590],[972,560],[950,530]],
  britain: [[836,212],[858,204],[870,230],[866,262],[884,290],[890,324],[868,340],[836,334],[842,302],[826,276],[838,248],[824,232]],
  ireland: [[770,262],[798,254],[808,284],[790,306],[766,296]],
  scandi:  [[960,200],[1000,170],[1050,180],[1080,230],[1060,290],[1020,310],[1000,270],[980,240]],
  africa:  [[560,620],[640,606],[720,612],[800,624],[880,640],[960,630],[1040,660],[1100,740],[1060,820],[940,860],[760,860],[620,800],[540,720]],
};

export function playFlight({ to, onSwap }) {
  const from = to === "en" ? "es" : "en";
  const A = CITIES[from], B = CITIES[to];
  const portrait = innerWidth / innerHeight < 1;
  const viewBox = portrait ? "430 0 740 900" : "0 0 1600 900";
  const route = `M${A.x},${A.y} Q600,250 ${B.x},${B.y}`;

  const el = document.createElement("div");
  el.className = "flight";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = `
    <svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id="f-clip"><circle cx="${GLOBE.cx}" cy="${GLOBE.cy}" r="${GLOBE.r - 4}"/></clipPath>
      </defs>
      <rect x="-2000" y="-2000" width="5600" height="5000" fill="#000"/>
      <g class="f-stars">${stars()}</g>

      <g class="f-globe">
        ${[0, 1, 2].map((i) => `
        <g class="f-boil" ${i ? 'style="display:none"' : ""}>
          <path d="${wobblyCircle(GLOBE, 9)}" fill="#2997FF" stroke="#F5F5F7" stroke-width="5" stroke-linejoin="round"/>
          <g clip-path="url(#f-clip)" fill="#6CC070" stroke="#F5F5F7" stroke-width="3.5" stroke-linejoin="round">
            ${Object.values(LAND).map((pts) => `<path d="${blob(pts, 5)}"/>`).join("")}
          </g>
          <path d="${blob([[560,300],[600,240],[650,200]], 4, false)}" fill="none" stroke="#F5F5F7" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
          <path d="${blob([[540,360],[548,340]], 3, false)}" fill="none" stroke="#F5F5F7" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
        </g>`).join("")}
      </g>

      <path d="${route}" fill="none" stroke="#F5F5F7" stroke-width="3" stroke-dasharray="6 10" opacity="0.35"/>
      <path class="f-route" d="${route}" fill="none" stroke="#F2B544" stroke-width="5" stroke-linecap="round"/>
      ${marker(A, "f-origin")}
      ${marker(B, "f-dest")}

      <g class="f-head" transform="translate(${portrait ? 470 : 96} ${portrait ? -30 : 120})">
        <text class="f-mono" y="0" font-size="18" fill="#86868B">TD 2611</text>
        <text y="62" font-size="64" font-weight="700" fill="#F5F5F7" letter-spacing="-2">${A.code} → ${B.code}</text>
        <text y="102" font-size="22" fill="#86868B">${A.name} — ${B.name} · 2 h 20 min</text>
      </g>

      <g class="f-plane">${plane()}</g>
    </svg>`;
  document.body.append(el);

  const q = (s) => el.querySelector(s);
  const routePath = q(".f-route");
  const len = routePath.getTotalLength();
  gsap.set(routePath, { strokeDasharray: len, strokeDashoffset: len });

  // Temblor de dibujo a mano: alterna las tres versiones del globo.
  const boils = [...el.querySelectorAll(".f-boil")];
  let frame = 0;
  const boil = setInterval(() => {
    boils[frame].style.display = "none";
    frame = (frame + 1) % boils.length;
    boils[frame].style.display = "";
  }, 120);

  return new Promise((resolve) => {
    const tl = gsap.timeline({ onComplete: finish });
    tl.from(el, { autoAlpha: 0, duration: 0.3, ease: "power2.out" }, 0)
      .from(".f-globe", { scale: 0.7, rotation: -12, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(1.7)" }, 0)
      .from([".f-head", ".f-origin"], { autoAlpha: 0, y: 12, duration: 0.4, stagger: 0.1 }, 0.2)
      .from(".f-dest", { autoAlpha: 0, scale: 0.5, transformOrigin: "50% 50%", duration: 0.4, ease: "back.out(2)" }, 0.4)
      .to(routePath, { strokeDashoffset: 0, duration: 1.5, ease: "power1.inOut" }, 0.55)
      .to(".f-plane", {
        duration: 1.5, ease: "power1.inOut",
        motionPath: { path: routePath, align: routePath, alignOrigin: [0.5, 0.5], autoRotate: true },
      }, 0.55)
      .fromTo(".f-plane > g", { scale: 0.7 }, { scale: 1.15, duration: 0.75, yoyo: true, repeat: 1, ease: "sine.inOut", transformOrigin: "50% 50%" }, 0.55)
      .add(onSwap, 1.2)
      .to(".f-dest .f-ping", { scale: 3.2, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "power2.out" }, 2.05)
      .to(el, { autoAlpha: 0, duration: 0.45, ease: "power2.inOut" }, 2.55);

    // Clic o Escape: salta al final (el idioma se cambia igualmente).
    const skip = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      tl.progress(1);
    };
    el.addEventListener("click", skip);
    addEventListener("keydown", skip);

    function finish() {
      clearInterval(boil);
      removeEventListener("keydown", skip);
      el.remove();
      resolve();
    }
  });
}

/* ---------- piezas del dibujo ---------- */

const jitter = (amp) => gsap.utils.random(-amp, amp);

// Contorno suave que pasa cerca de cada punto, con temblor (curvas por puntos medios).
function blob(points, amp, closed = true) {
  const p = points.map(([x, y]) => [x + jitter(amp), y + jitter(amp)]);
  if (!closed) return `M${p.map((pt) => pt.join(",")).join(" L")}`;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${mid(p.at(-1), p[0]).join(",")}`;
  p.forEach((pt, i) => { d += ` Q${pt.join(",")} ${mid(pt, p[(i + 1) % p.length]).join(",")}`; });
  return d + "Z";
}

function wobblyCircle({ cx, cy, r }, amp) {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  return blob(pts, amp);
}

function stars() {
  let out = "";
  for (let i = 0; i < 160; i++) {
    out += `<circle cx="${gsap.utils.random(-300, 1900, 1)}" cy="${gsap.utils.random(-1200, 2100, 1)}" r="${gsap.utils.random(0.6, 1.8)}" fill="#F5F5F7" opacity="${gsap.utils.random(0.15, 0.7)}"/>`;
  }
  return out;
}

function marker(c, cls) {
  const right = c.x > 800;
  const tx = c.x + (right ? 24 : -24);
  return `<g class="${cls}">
    <circle class="f-ping" cx="${c.x}" cy="${c.y}" r="11" fill="none" stroke="#F2B544" stroke-width="3"/>
    <circle cx="${c.x}" cy="${c.y}" r="9" fill="#F5F5F7" stroke="#000" stroke-width="3"/>
    <g transform="rotate(${right ? -5 : 4} ${tx} ${c.y})">
      <rect x="${right ? tx - 8 : tx - 112}" y="${c.y - 26}" width="120" height="66" rx="10" fill="#000" opacity="0.55"/>
      <text x="${tx}" y="${c.y + 8}" text-anchor="${right ? "start" : "end"}" font-size="32" font-weight="700" fill="#F5F5F7">${c.code}</text>
      <text x="${tx}" y="${c.y + 32}" text-anchor="${right ? "start" : "end"}" font-size="18" fill="#d1d1d6">${c.name}</text>
    </g>
  </g>`;
}

// Avión visto desde arriba, mirando a +x, centrado en el origen.
function plane() {
  return `<g><g fill="#F5F5F7" stroke="#000" stroke-width="2" stroke-linejoin="round">
    <path d="M8-4-8-38h-8l2 34zM8 4-8 38h-8l2-34z"/>
    <path d="M-20-4l-10-13h-6l7 13zM-20 4l-10 13h-6l7-13z"/>
    <path d="M-32 0c0-3 4-5 10-5h44c9 0 15 2 18 5-3 3-9 5-18 5h-44c-6 0-10-2-10-5z"/>
  </g></g>`;
}
