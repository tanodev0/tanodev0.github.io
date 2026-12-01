"""Arranque de Musamy en el navegador.

Ejecuta los módulos reales de Musamy (py/) sin tocarlos. Solo se sustituye lo que
depende del sistema: FluidSynth -> sintetizador WebAudio, hilo del reproductor ->
fotogramas de requestAnimationFrame, diálogo nativo de archivos -> <input type=file>,
y los archivos guardados se descargan en el navegador.
"""
import os
import sys
import types

import js

# python-rtmidi y pyfluidsynth no existen en Pyodide; la demo no los usa.
for name in ("rtmidi", "fluidsynth"):
    sys.modules.setdefault(name, types.ModuleType(name))

import pygame  # noqa: E402

import engine  # noqa: E402
import piano_roll  # noqa: E402

synth_js = js.musamySynth

# En el navegador la ventana no se redimensiona: el canvas mide 1400x860 y el CSS lo escala.
_set_mode = pygame.display.set_mode
pygame.display.set_mode = lambda size=(0, 0), flags=0, *a, **k: _set_mode(size, flags & ~pygame.RESIZABLE, *a, **k)


class WebSynth:
    """Misma interfaz que engine.FluidSynth, pero suena con WebAudio (synth.js)."""
    name = "WebAudio"

    def program(self, ch, program, drum=False):
        synth_js.program(ch, program, bool(drum))

    def noteon(self, ch, pitch, vel):
        synth_js.noteon(ch, pitch, vel)

    def noteoff(self, ch, pitch):
        synth_js.noteoff(ch, pitch)

    def cc(self, ch, ctrl, value):
        synth_js.cc(ch, ctrl, value)

    def pitch(self, ch, value):
        pass

    def all_off(self, ch):
        synth_js.allOff(ch)

    def close(self):
        synth_js.allOff(-1)


def _download_after(fn):
    def wrapper(*args):
        out = fn(*args)
        path = out if isinstance(out, str) else args[-1]
        js.musamyDownload(path)
        return out
    return wrapper


piano_roll.make_synth = lambda: (WebSynth(), None)
piano_roll.Player = lambda synth: engine.Player(synth, threaded=False)
piano_roll.MidiInput.available = staticmethod(lambda: [])
piano_roll.LOG_PATH = "/tmp/musamy/midi_input.log"
piano_roll.SAVE_DIR = "/home/pyodide/Musamy"
piano_roll.ask_file = lambda: js.musamyPickFile() and None
piano_roll.save_midi = _download_after(piano_roll.save_midi)
piano_roll.export_png = _download_after(piano_roll.export_png)
piano_roll.read_clipboard = lambda: ""


def _import_only_on_mac(self, *args, **kwargs):
    # En el navegador no hay yt-dlp ni Muscriptor (PyTorch): solo en la app de Mac.
    self.importing = None
    self.flash(js.tr("Convertir canciones a MIDI solo funciona en la app de Mac",
                     "Converting songs to MIDI only works in the Mac app"), 4000)


piano_roll.App.open_import = _import_only_on_mac
piano_roll.App.start_import = _import_only_on_mac

app = piano_roll.App()


def step():
    """Una vuelta del bucle de App.run(), llamada en cada fotograma."""
    for ev in pygame.event.get():
        app.handle(ev)
    p = app.player
    if p.playing:
        p.advance(p.now())
    app.tick()
    app.draw()


def open_song(path):
    app.open(path)
    app.show_help = True
