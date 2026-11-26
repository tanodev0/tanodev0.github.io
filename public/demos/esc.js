// Escape cierra la demo: dentro del iframe la tecla no llega a la página
// principal, así que se le avisa con postMessage. Se intercepta antes de que
// la vea el programa (los ejemplos de SDL3 salen con Escape y se congelarían).
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  e.stopImmediatePropagation();
  e.preventDefault();
  parent.postMessage("demo:close", location.origin);
}, true);
