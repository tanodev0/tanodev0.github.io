// Sintetizador General MIDI mínimo con WebAudio.
// Sustituye a FluidSynth: una voz (oscilador + filtro + envolvente) por nota,
// timbre según la familia GM del programa, y batería sintetizada en el canal 9.

const FAMILIES = [
  // [primer programa, onda, ataque, caída, sostenido, liberación, corte del filtro]
  [0, "triangle", 0.005, 0.9, 0.25, 0.35, 5000],   // pianos
  [8, "sine", 0.002, 0.5, 0.0, 0.4, 8000],          // percusión cromática
  [16, "square", 0.01, 0.1, 0.8, 0.12, 2500],       // órganos
  [24, "triangle", 0.003, 0.6, 0.15, 0.25, 3500],   // guitarras
  [32, "sawtooth", 0.005, 0.3, 0.6, 0.1, 900],      // bajos
  [40, "sawtooth", 0.18, 0.2, 0.85, 0.5, 2200],     // cuerdas
  [56, "square", 0.04, 0.2, 0.75, 0.15, 2000],      // metales
  [64, "square", 0.04, 0.2, 0.75, 0.15, 1800],      // lengüeta
  [72, "sine", 0.06, 0.1, 0.85, 0.2, 6000],         // flautas
  [80, "square", 0.01, 0.1, 0.8, 0.1, 3500],        // leads
  [88, "sawtooth", 0.4, 0.3, 0.8, 0.8, 1500],       // pads
  [96, "triangle", 0.05, 0.5, 0.4, 0.6, 3000],      // efectos
];

function family(program) {
  let f = FAMILIES[0];
  for (const x of FAMILIES) if (program >= x[0]) f = x;
  return f;
}

export function createSynth() {
  let ctx = null, master = null, noise = null;
  const programs = new Array(16).fill(0);
  const volume = new Array(16).fill(1);
  const sustain = new Array(16).fill(false);
  const voices = new Map();          // "ch:pitch" -> voz
  const held = new Set();            // notas soltadas mientras el pedal está pisado

  function start() {
    if (ctx) return ctx.resume();
    ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(comp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx.resume();
  }

  const freq = (p) => 440 * Math.pow(2, (p - 69) / 12);

  function drum(pitch, vel) {
    const t = ctx.currentTime, g = ctx.createGain(), amp = (vel / 127) * volume[9];
    g.connect(master);
    if (pitch === 35 || pitch === 36) {            // bombo
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(140, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
      g.gain.setValueAtTime(amp * 1.4, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      o.connect(g); o.start(t); o.stop(t + 0.32);
      return;
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    src.buffer = noise;
    const hat = pitch === 42 || pitch === 44 || pitch === 46 || pitch >= 49;
    f.type = hat ? "highpass" : "bandpass";
    f.frequency.value = hat ? 7000 : 1800;
    const len = pitch === 46 ? 0.25 : hat ? 0.06 : 0.18;
    g.gain.setValueAtTime(amp * (hat ? 0.5 : 0.9), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(f).connect(g); src.start(t); src.stop(t + len + 0.02);
  }

  function release(key) {
    const v = voices.get(key);
    if (!v) return;
    voices.delete(key);
    const t = ctx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setValueAtTime(v.g.gain.value, t);
    v.g.gain.exponentialRampToValueAtTime(0.0001, t + v.rel);
    v.o.stop(t + v.rel + 0.05);
  }

  return {
    start,
    program(ch, program) { programs[ch] = program; },
    noteon(ch, pitch, vel) {
      if (!ctx || ctx.state !== "running") return;
      if (vel === 0) return this.noteoff(ch, pitch);
      if (ch === 9) return drum(pitch, vel);
      const key = ch + ":" + pitch;
      held.delete(key);
      release(key);
      const [, wave, a, dcy, s, rel, cut] = family(programs[ch]);
      const t = ctx.currentTime, amp = (vel / 127) * 0.22 * volume[ch];
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = wave;
      o.frequency.value = freq(pitch);
      f.type = "lowpass";
      f.frequency.value = cut;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + a);
      g.gain.exponentialRampToValueAtTime(Math.max(amp * s, 0.0001), t + a + dcy);
      o.connect(f).connect(g).connect(master);
      o.start(t);
      voices.set(key, { o, g, rel });
    },
    noteoff(ch, pitch) {
      if (!ctx) return;
      const key = ch + ":" + pitch;
      if (sustain[ch]) held.add(key);
      else release(key);
    },
    cc(ch, ctrl, value) {
      if (ctrl === 7) volume[ch] = value / 127;
      if (ctrl === 64) {
        sustain[ch] = value >= 64;
        if (!sustain[ch] && ctx) {
          for (const key of [...held]) if (key.startsWith(ch + ":")) { held.delete(key); release(key); }
        }
      }
    },
    allOff(ch) {
      if (!ctx) return;
      for (const key of [...voices.keys()]) if (ch < 0 || key.startsWith(ch + ":")) release(key);
      for (const key of [...held]) if (ch < 0 || key.startsWith(ch + ":")) held.delete(key);
    },
  };
}
