// Idioma de las demos: ?lang= (lo pasa el portfolio) o el elegido en la web.
// Los textos fijos llevan el inglés junto al español en el HTML:
//   data-en="..."              → innerHTML
//   data-en-aria-label, data-en-placeholder, data-en-title, data-en-cmd → atributos
// Los textos que genera el JS usan tr("español", "english").
// Se carga con defer, así corre con el DOM listo y antes de los módulos.
(() => {
  const param = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch {}
  const lang = param === "en" || param === "es" ? param : saved === "en" ? "en" : "es";

  window.DEMO_LANG = lang;
  window.tr = (es, en) => (lang === "en" ? en : es);
  document.documentElement.lang = lang;
  if (lang !== "en") return;

  document.querySelectorAll("[data-en]").forEach((el) => { el.innerHTML = el.dataset.en; });
  for (const attr of ["aria-label", "placeholder", "title"]) {
    document.querySelectorAll(`[data-en-${attr}]`).forEach((el) => el.setAttribute(attr, el.getAttribute(`data-en-${attr}`)));
  }
  document.querySelectorAll("[data-en-cmd]").forEach((el) => { el.dataset.cmd = el.dataset.enCmd; });
})();
