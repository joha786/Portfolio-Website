// Tiny WebAudio synth for game sound effects (no audio files needed).
let ctx: AudioContext | null = null;
export let muted = false;
try { muted = localStorage.getItem("sh-muted") === "1"; } catch {}
export function setMuted(m: boolean) { muted = m; try { localStorage.setItem("sh-muted", m ? "1" : "0"); } catch {} }

function tone(freq: number, dur: number, type: OscillatorType = "sine", vol = 0.08, slide = 0, delay = 0) {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch {}
}

export function play(name: "hit" | "noise" | "power" | "miss" | "level" | "over" | "split" | "click") {
  switch (name) {
    case "hit": tone(660 + Math.random() * 120, 0.09, "triangle", 0.07, 300); break;
    case "split": tone(440, 0.12, "square", 0.04, 400); break;
    case "noise": tone(160, 0.25, "sawtooth", 0.08, -80); break;
    case "miss": tone(220, 0.08, "sine", 0.03, -40); break;
    case "power": [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.06, 0, i * 0.06)); break;
    case "level": [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, "triangle", 0.07, 0, i * 0.09)); break;
    case "over": [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, "sawtooth", 0.05, 0, i * 0.14)); break;
    case "click": tone(880, 0.04, "square", 0.03); break;
  }
}
