import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createProbe } from "./probe.js";

gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

createProbe(document.querySelector(".hero__canvas"), document.querySelector(".probe"), { reduced });

// Demos: cada una es una página aislada en /demos/<id>/. Al cerrar se vacía el
// iframe, lo que detiene su bucle, su audio y su runtime (WASM, Pyodide, JVM).
const dialog = document.querySelector(".demo");
const frame = dialog.querySelector(".demo__frame");
let opener = null;
document.querySelectorAll("[data-demo]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const url = `${import.meta.env.BASE_URL}demos/${btn.dataset.demo}/index.html`;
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
  gsap.ticker.lagSmoothing(0);

  // Entrada: el titular sube línea a línea.
  gsap.timeline({ defaults: { ease: "expo.out" } })
    .from(".hero__title .line > span", { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.2)
    .from([".hero .eyebrow", ".hero__lede"], { autoAlpha: 0, y: 16, duration: 0.9, stagger: 0.1 }, 0.7)
    .from(".probe", { autoAlpha: 0, x: 24, duration: 0.9 }, 0.9)
    .from(".bar", { autoAlpha: 0, duration: 0.8 }, 0.9);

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
