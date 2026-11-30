import { defineConfig } from "vite";

// El curso de C (public/c-course) es una SPA con rutas reales: /c-course/ex/<id>.
// En desarrollo y en `vite preview` cualquier ruta sin extensión bajo /c-course
// sirve su index.html; en GitHub Pages lo hace public/404.html.
const courseFallback = (req, _res, next) => {
  const path = req.url.split("?")[0];
  if (/^\/c-course(\/[^.]*)?$/.test(path)) req.url = "/c-course/index.html" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "");
  next();
};

export default defineConfig({
  plugins: [{
    name: "c-course-routes",
    configureServer(server) { server.middlewares.use(courseFallback); },
    configurePreviewServer(server) { server.middlewares.use(courseFallback); },
  }],
});
