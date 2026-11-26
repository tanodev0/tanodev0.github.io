import * as THREE from "three";
import { t } from "./i18n.js";

const COLORS = { ink: 0x000000, line: 0x2c2c2e, wire: 0x86868b, ray: 0x2997ff, hit: 0xf2b544 };

/**
 * Fondo de toda la página: una cuadrícula en perspectiva que avanza con el
 * scroll. En el hero, además, una malla en wireframe con eliminación de líneas
 * ocultas que un rayo va sondeando; sigue al cursor y, si nadie lo mueve,
 * barre la malla solo. Al salir del hero la malla se desvanece.
 */
export function createProbe(canvas, panel, { reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COLORS.ink, 9, 20);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0.6, 9);

  // Malla: relleno del color del fondo (tapa las aristas traseras) + aristas.
  const geometry = new THREE.TorusKnotGeometry(1.25, 0.42, 96, 12, 2, 3);
  const object = new THREE.Group();
  const solid = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    color: COLORS.ink, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  }));
  const wireMat = new THREE.LineBasicMaterial({ color: COLORS.wire, transparent: true, opacity: 0.55 });
  wireMat.userData.max = 0.55;
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geometry), wireMat);
  object.add(solid, wire);
  scene.add(object);

  const grid = new THREE.GridHelper(40, 40, COLORS.line, COLORS.line);
  grid.position.y = -2.6;
  scene.add(grid);

  // Rayo, triángulo tocado y normal.
  const emitter = new THREE.Vector3(-7, 4.5, 3);
  const rayGeo = new THREE.BufferGeometry().setFromPoints([emitter, emitter]);
  const ray = new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: COLORS.ray }));
  const triGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(9), 3));
  const tri = new THREE.LineLoop(triGeo, new THREE.LineBasicMaterial({ color: COLORS.hit, depthTest: false }));
  const normalGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
  const normal = new THREE.Line(normalGeo, new THREE.LineBasicMaterial({ color: COLORS.hit, depthTest: false }));
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: COLORS.hit, depthTest: false }));
  for (const o of [ray, tri, normal, dot]) { o.renderOrder = 2; o.visible = false; scene.add(o); }

  const out = Object.fromEntries([...panel.querySelectorAll("[data-probe]")].map((el) => [el.dataset.probe, el]));
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const target = new THREE.Vector2();
  let lastUserMove = -Infinity;

  canvas.parentElement.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    target.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    lastUserMove = performance.now();
  });

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const wide = w > 860;
    object.position.set(wide ? 2.6 : 0, wide ? 0.35 : 2.1, 0);
    object.scale.setScalar(wide ? 0.88 : 0.7);
    wireMat.userData.max = wide ? 0.55 : 0.3; // en móvil el texto va encima de la malla
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  const fmt = (v) => (v >= 0 ? " " : "") + v.toFixed(2);

  function probe() {
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObject(solid, false)[0];
    panel.classList.toggle("is-hit", !!hit);
    for (const o of [ray, tri, normal, dot]) o.visible = !!hit;
    if (!hit) {
      out.state.textContent = t("probe.searching"); out.tri.textContent = out.hit.textContent = out.dist.textContent = "—";
      return;
    }
    const { a: ia, b: ib, c: ic } = hit.face;
    const pos = geometry.attributes.position;
    for (const [v, i] of [[a, ia], [b, ib], [c, ic]]) v.fromBufferAttribute(pos, i).applyMatrix4(solid.matrixWorld);
    triGeo.attributes.position.array.set([...a.toArray(), ...b.toArray(), ...c.toArray()]);
    triGeo.attributes.position.needsUpdate = true;

    rayGeo.setFromPoints([emitter, hit.point]);
    dot.position.copy(hit.point);
    n.copy(hit.face.normal).transformDirection(solid.matrixWorld).multiplyScalar(0.6).add(hit.point);
    normalGeo.setFromPoints([hit.point, n]);

    const local = solid.worldToLocal(hit.point.clone());
    out.state.textContent = t("probe.impact");
    out.tri.textContent = "#" + String(hit.faceIndex).padStart(4, "0");
    out.hit.textContent = `${fmt(local.x)} ${fmt(local.y)} ${fmt(local.z)}`;
    out.dist.textContent = hit.distance.toFixed(3);
  }

  let appear = 1;        // aparición inicial de las aristas (0 → 1)
  let lastDrawn = "";

  function frame(t) {
    const s = t / 1000;
    // 1 en el hero, 0 cuando ya se ha bajado un 70 % de pantalla.
    const heroVis = Math.max(0, 1 - scrollY / (innerHeight * 0.7));
    grid.position.z = (scrollY * 0.006) % 1;   // el suelo avanza con el scroll
    object.visible = heroVis > 0;
    wireMat.opacity = wireMat.userData.max * appear * heroVis;
    // Fuera del hero solo se ve la cuadrícula: se repinta si cambia el scroll.
    if (!object.visible) {
      for (const o of [ray, tri, normal, dot]) o.visible = false;
      const key = `${scrollY}|${canvas.clientWidth}x${canvas.clientHeight}`;
      if (key === lastDrawn) return;
      lastDrawn = key;
      renderer.render(scene, camera);
      return;
    }
    lastDrawn = "";
    // La cámara se coloca antes de proyectar nada: con la matriz de vista sin
    // actualizar, project() divide entre w = 0 y devuelve NaN.
    camera.position.x = pointer.x * 0.35;
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    // Sin cursor reciente, el puntero barre la malla siguiendo una curva de Lissajous.
    if (t - lastUserMove > 2500) {
      const p = object.position.clone().project(camera);
      target.set(p.x + Math.sin(s * 0.7) * 0.22, p.y + Math.sin(s * 1.1 + 1) * 0.3);
    }
    pointer.lerp(target, 0.12);
    object.rotation.set(s * 0.11, s * 0.17, 0);
    object.updateMatrixWorld();
    probe();
    for (const o of [ray, tri, normal, dot]) o.visible &&= heroVis > 0.35;
    renderer.render(scene, camera);
  }

  if (reduced) {
    // Un único fotograma fijo, con un impacto visible.
    lastUserMove = Infinity;
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    const p = object.position.clone().project(camera);
    pointer.set(p.x + 0.05, p.y + 0.12);
    target.copy(pointer);
    const still = () => requestAnimationFrame(() => frame(4000));
    still();
    new ResizeObserver(still).observe(canvas);
    addEventListener("scroll", still, { passive: true });
    return;
  }

  // El navegador ya pausa requestAnimationFrame en pestañas ocultas.
  renderer.setAnimationLoop(frame);

  // Entrada: las aristas aparecen.
  appear = 0;
  const start = performance.now();
  (function fade() {
    const k = Math.min((performance.now() - start) / 1400, 1);
    appear = 1 - Math.pow(1 - k, 3);
    if (k < 1) requestAnimationFrame(fade);
  })();
}
