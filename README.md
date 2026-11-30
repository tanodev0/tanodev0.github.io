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

## Curso de C (`/c-course/`)

`public/c-course/` es el curso interactivo de C, generado desde el proyecto `leetcode` con `python3 build_web.py`.
Compila C en el navegador con clang en WebAssembly: `npm run clang` (se ejecuta solo antes de `dev` y `build`)
copia el compilador de `@yowasp/clang` a `public/c-course/clang/`, comprimido y fuera de git.
Las rutas del curso (`/c-course/ex/<id>`) las resuelve `vite.config.js` en local y `public/404.html` en GitHub Pages.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera dist/
```
