import { defineConfig } from "vite";

// Code Dojo (public/dojo) es una SPA con rutas reales: /dojo/ex/<id>.
// En desarrollo y en `vite preview` cualquier ruta sin extensión bajo /dojo
// sirve su index.html; en GitHub Pages lo hace public/404.html.
const courseFallback = (req, _res, next) => {
  const path = req.url.split("?")[0];
  if (/^\/dojo(\/[^.]*)?$/.test(path)) req.url = "/dojo/index.html" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "");
  next();
};

export default defineConfig({
  plugins: [{
    name: "dojo-routes",
    configureServer(server) { server.middlewares.use(courseFallback); },
    configurePreviewServer(server) { server.middlewares.use(courseFallback); },
  }],
});
