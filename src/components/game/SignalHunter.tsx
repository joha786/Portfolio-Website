"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, RotateCcw, Trophy, X, Zap } from "lucide-react";

// "Signal Hunter": an original mini-game. Click clean data points (signal)
// to train your model, avoid noisy outliers, and keep your combo alive.

type Orb = { x: number; y: number; r: number; born: number; life: number; noise: boolean; hue: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
type Pop = { x: number; y: number; text: string; born: number; color: string };

const ROUND = 30;
const BEST_KEY = "signal-hunter-best";

export function openGame() {
  window.dispatchEvent(new Event("open-game"));
}

function rating(acc: number, score: number) {
  if (score === 0) return "Model untrained. Give it another epoch!";
  if (acc >= 0.9 && score >= 600) return "State of the art. Submit it to CVPR! 🏆";
  if (acc >= 0.8) return "Great generalisation. Reviewers are impressed.";
  if (acc >= 0.6) return "Decent baseline. A bit more training?";
  return "Overfitting to noise. Try again!";
}

export default function SignalHunter() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"intro" | "play" | "over">("intro");
  const [hud, setHud] = useState({ score: 0, combo: 1, time: ROUND, acc: 1 });
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const loopRef = useRef<() => void>(() => {});
  const state = useRef({ orbs: [] as Orb[], sparks: [] as Spark[], pops: [] as Pop[], score: 0, combo: 1, hits: 0, misses: 0, start: 0, nextSpawn: 0, raf: 0 });

  useEffect(() => {
    const onOpen = () => {
      try { setBest(Number(localStorage.getItem(BEST_KEY)) || 0); } catch {}
      setOpen(true); setPhase("intro");
    };
    window.addEventListener("open-game", onOpen);
    return () => window.removeEventListener("open-game", onOpen);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const end = useCallback(() => {
    const s = state.current;
    cancelAnimationFrame(s.raf);
    const c = canvas.current;
    if (c) c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setPhase("over");
    setBest((b) => {
      if (s.score > b) {
        setNewBest(true);
        try { localStorage.setItem(BEST_KEY, String(s.score)); } catch {}
        return s.score;
      }
      setNewBest(false);
      return b;
    });
  }, []);

  const loop = useCallback(() => {
    const c = canvas.current; if (!c) return;
    const ctx = c.getContext("2d")!;
    const s = state.current;
    const now = performance.now();
    const t = (now - s.start) / 1000;
    const w = c.clientWidth, h = c.clientHeight;
    const progress = Math.min(t / ROUND, 1);

    // spawn
    if (now > s.nextSpawn) {
      const noise = Math.random() < 0.22 + progress * 0.18;
      const r = (Math.min(w, h) / 16) * (1 - progress * 0.35) * (0.8 + Math.random() * 0.4);
      s.orbs.push({ x: r + Math.random() * (w - 2 * r), y: r + Math.random() * (h - 2 * r), r, born: now, life: 1700 - progress * 800, noise, hue: Math.random() < 0.5 ? 262 : 190 });
      s.nextSpawn = now + 620 - progress * 380;
    }

    ctx.clearRect(0, 0, w, h);
    // grid
    ctx.strokeStyle = "rgba(148,163,184,0.08)"; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    // orbs
    s.orbs = s.orbs.filter((o) => {
      const age = (now - o.born) / o.life;
      if (age >= 1) {
        if (!o.noise) { s.misses++; s.combo = 1; s.pops.push({ x: o.x, y: o.y, text: "missed", born: now, color: "#94a3b8" }); }
        return false;
      }
      const scale = age < 0.15 ? age / 0.15 : age > 0.8 ? (1 - age) / 0.2 : 1;
      const r = o.r * scale;
      if (o.noise) {
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(now / 300);
        ctx.fillStyle = "rgba(239,68,68,0.18)"; ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const rr = i % 2 ? r * 0.55 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.rotate(-now / 300); ctx.fillStyle = "#fca5a5"; ctx.font = `bold ${r * 0.7}px monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", 0, 1);
        ctx.restore();
      } else {
        const g = ctx.createRadialGradient(o.x - r / 3, o.y - r / 3, r / 6, o.x, o.y, r);
        g.addColorStop(0, `hsl(${o.hue} 95% 85%)`); g.addColorStop(1, `hsl(${o.hue} 85% 55%)`);
        ctx.shadowColor = `hsl(${o.hue} 90% 60%)`; ctx.shadowBlur = 20;
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        // life ring
        ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(o.x, o.y, r + 5, -Math.PI / 2, -Math.PI / 2 + (1 - age) * Math.PI * 2); ctx.stroke();
      }
      return true;
    });

    // sparks
    s.sparks = s.sparks.filter((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 0.025;
      ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
      return p.life > 0;
    });
    ctx.globalAlpha = 1;
    // pops
    s.pops = s.pops.filter((p) => {
      const a = (now - p.born) / 800;
      ctx.globalAlpha = 1 - a; ctx.fillStyle = p.color; ctx.font = "bold 16px ui-monospace, monospace"; ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y - a * 30);
      return a < 1;
    });
    ctx.globalAlpha = 1;

    const total = s.hits + s.misses;
    setHud({ score: s.score, combo: s.combo, time: Math.max(0, Math.ceil(ROUND - t)), acc: total ? s.hits / total : 1 });
    if (t >= ROUND) return end();
    s.raf = requestAnimationFrame(() => loopRef.current());
  }, [end]);

  useEffect(() => { loopRef.current = loop; }, [loop]);

  const start = () => {
    const c = canvas.current!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr;
    c.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
    Object.assign(state.current, { orbs: [], sparks: [], pops: [], score: 0, combo: 1, hits: 0, misses: 0, start: performance.now(), nextSpawn: 0 });
    setPhase("play");
    cancelAnimationFrame(state.current.raf);
    state.current.raf = requestAnimationFrame(loop);
  };

  useEffect(() => () => cancelAnimationFrame(state.current.raf), []);
  useEffect(() => { if (!open) cancelAnimationFrame(state.current.raf); }, [open]);

  const hit = (e: React.PointerEvent) => {
    if (phase !== "play") return;
    const r = canvas.current!.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const s = state.current, now = performance.now();
    for (let i = s.orbs.length - 1; i >= 0; i--) {
      const o = s.orbs[i];
      if (Math.hypot(o.x - x, o.y - y) <= o.r + 8) {
        s.orbs.splice(i, 1);
        const color = o.noise ? "#ef4444" : `hsl(${o.hue} 90% 65%)`;
        for (let k = 0; k < 16; k++) { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 4; s.sparks.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color }); }
        if (o.noise) {
          s.score = Math.max(0, s.score - 25); s.combo = 1; s.misses++;
          s.pops.push({ x: o.x, y: o.y, text: "-25 noise!", born: now, color: "#ef4444" });
          canvas.current!.animate([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 200 });
        } else {
          const gain = 10 * s.combo;
          s.score += gain; s.hits++; s.combo = Math.min(s.combo + 1, 8);
          s.pops.push({ x: o.x, y: o.y, text: `+${gain}`, born: now, color: "#a78bfa" });
        }
        return;
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/60 p-3 backdrop-blur-md"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }} transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/10 bg-[#07070c] text-white shadow-2xl shadow-violet-500/20">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-sm"><Zap className="size-4 text-violet-400" /> <span className="hidden sm:inline">signal_hunter.py</span></div>
              <div className="flex items-center gap-3 whitespace-nowrap font-mono text-xs sm:gap-4 sm:text-sm">
                <span>score <b className="text-violet-300">{hud.score}</b></span>
                <span>combo <b className="text-cyan-300">x{hud.combo}</b></span>
                <span>acc <b className="text-emerald-300">{Math.round(hud.acc * 100)}%</b></span>
                <span>⏱ <b className={hud.time <= 5 && phase === "play" ? "text-red-400" : ""}>{hud.time}s</b></span>
                <button onClick={() => setOpen(false)} aria-label="Close game" className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"><X className="size-4" /></button>
              </div>
            </div>
            <div className="relative h-[62vh] max-h-[520px] min-h-[360px]">
              <canvas ref={canvas} onPointerDown={hit} className="absolute inset-0 size-full cursor-crosshair touch-none" />
              {phase === "play" && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/10">
                  <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-[width] duration-200" style={{ width: `${(hud.time / ROUND) * 100}%` }} />
                </div>
              )}
              <AnimatePresence>
                {phase !== "play" && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.25),transparent_70%)] p-6 text-center">
                    {phase === "intro" ? (
                      <div className="max-w-md">
                        <p className="font-mono text-xs uppercase tracking-widest text-violet-300">mini-game</p>
                        <h3 className="mt-2 text-4xl font-bold">Signal Hunter</h3>
                        <p className="mt-3 text-white/70">Train your model in 30 seconds. Click the glowing <span className="text-cyan-300">data points</span> before they fade, and avoid the red <span className="text-red-400">noise</span>. Chain hits for up to an x8 combo.</p>
                        <div className="mt-5 flex items-center justify-center gap-6 text-sm text-white/70">
                          <span className="flex items-center gap-2"><span className="size-4 rounded-full bg-gradient-to-br from-violet-300 to-violet-600 shadow-[0_0_12px_#8b5cf6]" /> +10 × combo</span>
                          <span className="flex items-center gap-2"><span className="text-lg text-red-400">✸</span> −25</span>
                        </div>
                        <button onClick={start} className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-7 py-3 font-semibold shadow-lg shadow-violet-500/30 transition hover:scale-105">
                          <Play className="size-4" /> Start training
                        </button>
                        {best > 0 && <p className="mt-4 font-mono text-xs text-white/50">your best: {best}</p>}
                      </div>
                    ) : (
                      <div className="max-w-md">
                        <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">epoch complete</p>
                        <h3 className="mt-2 text-6xl font-bold">{hud.score}</h3>
                        {newBest && <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-sm text-amber-300"><Trophy className="size-4" /> New high score!</p>}
                        <p className="mt-3 text-white/70">Accuracy {Math.round(hud.acc * 100)}% · Best {best}</p>
                        <p className="mt-2 text-lg">{rating(hud.acc, hud.score)}</p>
                        <button onClick={start} className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-7 py-3 font-semibold shadow-lg shadow-violet-500/30 transition hover:scale-105">
                          <RotateCcw className="size-4" /> Train again
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
