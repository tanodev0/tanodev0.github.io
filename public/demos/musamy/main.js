import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v0.29.3/full/pyodide.mjs";
import { createSynth } from "./synth.js";

const MODULES = ["piano_roll", "roll", "editor", "engine", "gm", "keyboard", "live", "midi_parser"];
const HOME = "/home/pyodide";

const canvas = document.getElementById("canvas");
const stage = document.querySelector(".demo-stage");

// La app dibuja a 1400x860; el canvas se escala entero dentro del escenario.
function fit() {
  const k = Math.min(stage.clientWidth / canvas.width, stage.clientHeight / canvas.height);
  canvas.style.width = canvas.width * k + "px";
  canvas.style.height = canvas.height * k + "px";
}
new ResizeObserver(fit).observe(stage);
const loading = document.querySelector(".loading");
const startBox = document.querySelector(".start");
const fileInput = document.getElementById("file");
const songSelect = document.getElementById("song");

function progress(msg, pct) {
  loading.querySelector(".msg").textContent = msg;
  loading.querySelector(".bar i").style.width = pct + "%";
}

const fetchBytes = async (url) => new Uint8Array(await (await fetch(url)).arrayBuffer());

let py, step, openSong;

// Funciones que llama web_main.py
const synth = createSynth();
globalThis.musamySynth = synth;
globalThis.musamyPickFile = () => fileInput.click();
globalThis.musamyDownload = (path) => {
  const data = py.FS.readFile(path);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = path.split("/").pop();
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

async function loadSong(name, bytes) {
  const path = `${HOME}/midi/${name}`;
  py.FS.writeFile(path, bytes ?? await fetchBytes(`./midi/${name}`));
  openSong(path);
  canvas.focus();
}

async function boot() {
  try {
    progress(tr("Descargando Python (Pyodide)…", "Downloading Python (Pyodide)…"), 10);
    py = await loadPyodide();
    py.canvas.setCanvas2D(canvas);

    progress(tr("Cargando pygame-ce y micropip…", "Loading pygame-ce and micropip…"), 40);
    await py.loadPackage(["pygame-ce", "micropip"]);

    progress(tr("Instalando mido…", "Installing mido…"), 65);
    await py.pyimport("micropip").install("mido");

    progress(tr("Copiando el código de Musamy…", "Copying Musamy's code…"), 80);
    py.FS.mkdirTree(`${HOME}/musamy`);
    py.FS.mkdirTree(`${HOME}/midi`);
    py.FS.mkdirTree("/tmp/musamy");
    await Promise.all(MODULES.map(async (m) =>
      py.FS.writeFile(`${HOME}/musamy/${m}.py`, await fetchBytes(`./py/${m}.py`))));
    py.FS.writeFile(`${HOME}/musamy/web_main.py`, await fetchBytes("./web_main.py"));

    progress(tr("Arrancando la app…", "Starting the app…"), 92);
    py.runPython(`import sys; sys.path.insert(0, "${HOME}/musamy")`);
    const web = py.pyimport("web_main");
    step = web.step;
    openSong = web.open_song;
    await loadSong(songSelect.value);

    loading.hidden = true;
    startBox.hidden = false;
    step();   // primer fotograma, visible detrás del botón
  } catch (e) {
    console.error(e);
    progress(tr("No se pudo cargar la demo: ", "Couldn't load the demo: ") + (e.message || e).toString().split("\n").slice(-2).join(" "), 100);
  }
}

function loop() {
  try {
    step();
  } catch (e) {
    console.error(e);
    return;
  }
  requestAnimationFrame(loop);
}

startBox.querySelector("button").addEventListener("click", async () => {
  await synth.start();
  startBox.hidden = true;
  canvas.focus();
  requestAnimationFrame(loop);
});

songSelect.addEventListener("change", () => loadSong(songSelect.value));
fileInput.addEventListener("change", async () => {
  const f = fileInput.files[0];
  if (!f) return;
  await loadSong(f.name.replace(/[^\w.\- ]/g, "_"), new Uint8Array(await f.arrayBuffer()));
  fileInput.value = "";
});

boot();
