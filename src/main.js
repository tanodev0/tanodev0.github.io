import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createProbe } from "./probe.js";
import { initI18n, setLang, preferredLang, onLangChange, lang } from "./i18n.js";
import { playFlight } from "./flight.js";

gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Idioma: se aplica el guardado (o el del navegador) sin animación; al pulsar
// el interruptor, el cambio va con el vuelo Madrid ⇄ Londres.
const langSwitch = document.querySelector(".lang");
onLangChange((l) => {
  langSwitch.dataset.active = l;
  langSwitch.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
});
initI18n();
if (preferredLang() !== "es") setLang(preferredLang());
let flying = false;
langSwitch.addEventListener("click", async (e) => {
  const next = e.target.closest("button")?.dataset.lang;
  if (!next || next === lang || flying) return;
  if (reduced) return setLang(next);
  flying = true;
  langSwitch.dataset.active = next;   // la píldora se mueve ya, antes del vuelo
  lenis?.stop();
  await playFlight({ to: next, onSwap: () => setLang(next) });
  lenis?.start();
  flying = false;
  langSwitch.querySelector(`[data-lang="${next}"]`).focus();
});

createProbe(document.querySelector(".hero__canvas"), document.querySelector(".probe"), { reduced });

// Demos: cada una es una página aislada en /demos/<id>/. Al cerrar se vacía el
// iframe, lo que detiene su bucle, su audio y su runtime (WASM, Pyodide, JVM).
const dialog = document.querySelector(".demo");
const frame = dialog.querySelector(".demo__frame");
let opener = null;
document.querySelectorAll("[data-demo]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const url = `${import.meta.env.BASE_URL}demos/${btn.dataset.demo}/index.html?lang=${lang}`;
    opener = btn;
    dialog.querySelector(".demo__title").textContent = btn.dataset.title;
    dialog.querySelector(".demo__open").href = url;
    frame.src = url;
    dialog.showModal();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
  }));
dialog.querySelector(".demo__close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
addEventListener("message", (e) => {
  if (e.origin === location.origin && e.source === frame.contentWindow && e.data === "demo:close") dialog.close();
});
dialog.addEventListener("close", () => {
  frame.src = "about:blank";
  lenis?.start();
  document.documentElement.style.overflow = "";
  opener?.focus();
});

let lenis = null;
if (!reduced) {
  lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));

  // Intro (una vez por sesión): la contribución a nasa/kms se escribe línea a
  // línea y la pantalla se levanta. Clic o cualquier tecla la salta.
  const intro = document.querySelector(".intro");
  const introTl = gsap.timeline({ paused: true });
  if (!sessionStorage.getItem("intro-seen")) {
    sessionStorage.setItem("intro-seen", "1");
    intro.hidden = false;
    lenis.stop();
    introTl
      .from(".intro__orbit", { autoAlpha: 0, scale: 0.6, duration: 0.6, ease: "back.out(1.6)" })
      .from(".intro__log li", { autoAlpha: 0, x: -12, duration: 0.35, stagger: 0.38, ease: "power2.out" }, 0.25)
      .to(".intro__ok", { scale: 1.04, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: "left center" }, "+=0.05")
      .to(intro, { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "+=0.55")
      .add(() => { intro.hidden = true; lenis.start(); });
    const skip = () => introTl.progress() < 0.8 && introTl.tweenFromTo(introTl.time(), introTl.duration(), { duration: 0.6 });
    intro.addEventListener("click", skip);
    addEventListener("keydown", skip, { once: true });
    // Arranca tras los primeros fotogramas: la primera compilación de WebGL
    // bloquea y, si no, la intro se saltaría ese tiempo.
    requestAnimationFrame(() => requestAnimationFrame(() => introTl.play()));
  }

  // Entrada: el titular sube línea a línea (después de la intro, si la hay).
  const heroTl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } })
    .from(".hero__title .line > span", { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.2)
    .from([".hero .eyebrow", ".hero__lede"], { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.1 }, 0.7)
    .from(".probe", { autoAlpha: 0, x: 24, duration: 0.9 }, 0.9)
    .from(".bar", { autoAlpha: 0, duration: 0.8 }, 0.9);
  if (intro.hidden) heroTl.play();
  else introTl.add(() => heroTl.play(), introTl.duration() - 0.6);

  // Cada captura se levanta como una pantalla al hacer scroll.
  document.querySelectorAll(".featured").forEach((section) => {
    gsap.fromTo(section.querySelector(".screen"),
      { rotateX: 38, scale: 0.86, y: 60 },
      { rotateX: 0, scale: 1, y: 0, ease: "none",
        scrollTrigger: { trigger: section.querySelector(".featured__stage"), start: "top 95%", end: "top 25%", scrub: 0.6 } });
    gsap.from(section.querySelector(".featured__title"), {
      yPercent: 40, autoAlpha: 0, duration: 1.1, ease: "expo.out",
      scrollTrigger: { trigger: section, start: "top 75%" },
    });
  });

  gsap.set([".features li", ".sec__list li"], { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch([".features li", ".sec__list li"], {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: "power3.out", overwrite: true }),
  });

  // Los enlaces internos usan el scroll suave.
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: 0 });
      if (target.id !== "top") target.setAttribute("tabindex", "-1"), target.focus({ preventScroll: true });
    }));
}
