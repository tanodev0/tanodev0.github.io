"""Genera dos piezas originales cortas para la demo (requiere mido)."""
import os
import random
import sys

import mido

OUT = sys.argv[1]


def track(mid, ch, program, notes, name):
    t = mido.MidiTrack()
    t.append(mido.MetaMessage("track_name", name=name, time=0))
    if ch != 9:
        t.append(mido.Message("program_change", channel=ch, program=program, time=0))
    ev = []
    for s, d, p, v in notes:
        ev += [(s, 1, p, v), (s + d, 0, p, 0)]
    ev.sort(key=lambda e: (e[0], e[1]))
    last = 0
    for s, on, p, v in ev:
        kind = "note_on" if on else "note_off"
        t.append(mido.Message(kind, channel=ch, note=p, velocity=v, time=s - last))
        last = s
    mid.tracks.append(t)


def nocturno():
    random.seed(7)
    mid = mido.MidiFile(ticks_per_beat=480)
    mid.tracks.append(mido.MidiTrack([mido.MetaMessage("set_tempo", tempo=600000)]))
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    mel, pad, bass, fl = [], [], [], []
    for bar in range(16):
        c = chords[bar % 4]
        b = bar * 1920
        for p in c:
            pad.append((b, 1900, p, 62))
        bass += [(b, 900, c[0] - 24, 90), (b + 960, 900, c[0] - 17, 80)]
        for i in range(8):
            mel.append((b + i * 240, 220 if i % 3 else 440,
                        random.choice(c) + 12 + random.choice([0, 2, 0, -1]), 96))
        if bar % 2:
            fl.append((b + 480, 1400, c[2] + 24, 80))
    track(mid, 0, 0, mel, "Piano")
    track(mid, 1, 48, pad, "Cuerdas")
    track(mid, 2, 32, bass, "Bajo")
    track(mid, 3, 73, fl, "Flauta")
    mid.save(os.path.join(OUT, "nocturno.mid"))


def groove():
    random.seed(3)
    mid = mido.MidiFile(ticks_per_beat=480)
    mid.tracks.append(mido.MidiTrack([mido.MetaMessage("set_tempo", tempo=500000)]))
    roots = [45, 41, 48, 43]
    drums, bass, keys, lead = [], [], [], []
    scale = [0, 3, 5, 7, 10, 12, 15]
    for bar in range(16):
        b = bar * 1920
        r = roots[(bar // 2) % 4]
        for i in range(8):
            s = b + i * 240
            drums.append((s, 120, 42, 70 if i % 2 else 90))
            if i in (0, 3, 5):
                drums.append((s, 120, 36, 110))
            if i in (2, 6):
                drums.append((s, 120, 38, 105))
            if i != 7:
                bass.append((s, 200, r - 12 + (12 if i == 4 else 0), 95))
        for p in (r + 12, r + 15, r + 19):
            keys += [(b + 240, 400, p, 70), (b + 1200, 400, p, 70)]
        if bar >= 4:
            for i in range(6):
                lead.append((b + i * 320, 300, r + 24 + random.choice(scale), 88))
    track(mid, 9, 0, drums, "Batería")
    track(mid, 0, 38, bass, "Bajo synth")
    track(mid, 1, 4, keys, "Piano eléctrico")
    track(mid, 2, 81, lead, "Lead")
    mid.save(os.path.join(OUT, "groove.mid"))


nocturno()
groove()
