# tanodev0.github.io

Portfolio de TanoDev. Se publica en https://tanodev0.github.io con GitHub Actions en cada push a `main`.

## Stack

- [Vite](https://vite.dev) para el build.
- [Three.js](https://threejs.org) para el *ray probe* del hero: una malla en wireframe que un rayo sondea con picking.
- [GSAP](https://gsap.com) + ScrollTrigger para las animaciones de entrada y de scroll, y [Lenis](https://lenis.darkroom.engineering) para el scroll suave.

## Demos

Cada proyecto se puede probar en el navegador. Las demos viven en `public/demos/<id>/` como páginas aisladas que el portfolio abre en un iframe; los scripts para regenerarlas están en `demos-src/<id>/`.

| Demo | Cómo corre |
|---|---|
| Musamy | Python real con Pyodide + pygame-ce, sonido con WebAudio |
| SDL3_r3d | C + SDL3 compilado a WebAssembly con Emscripten |
| RayTracing-With-C | C + SDL2 compilado a WebAssembly con Emscripten |
| JavaCompiler | Bytecode Java real con CheerpJ |
| sprout | Simulación con las plantillas reales extraídas del script |

## Code Dojo (`/dojo/`)

`public/dojo/` es el curso interactivo (antes «curso de C», `/c-course/` redirige), generado desde el proyecto `leetcode` con `python3 build_web.py`.
Los ejercicios se resuelven en C, C++, Python o Java y se ejecutan en el navegador: C y C++ con clang en WebAssembly, Python con Pyodide y Java con CheerpJ (desde su CDN, dentro de un worker).
`npm run runtimes` (se ejecuta solo antes de `dev` y `build`) copia clang (`@yowasp/clang`) y Pyodide a `public/dojo/clang/` y `public/dojo/pyodide/`, fuera de git.
Las rutas (`/dojo/ex/<id>`) las resuelve `vite.config.js` en local y `public/404.html` en GitHub Pages.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```
