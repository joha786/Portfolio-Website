"use client";
import { useEffect, useRef } from "react";

// Site-wide animated circuit board: right-angle traces with glowing data
// packets travelling along them, solder pads, and a faint hex/binary layer.
export default function CircuitBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const G = 28; // grid size
    type Trace = { pts: [number, number][]; len: number; segs: number[] };
    type Packet = { t: number; trace: Trace; speed: number; hue: 0 | 1 };
    let traces: Trace[] = [], packets: Packet[] = [], w = 0, h = 0, raf = 0;
    let glyphs: { x: number; y: number; c: string; a: number }[] = [];

    const cssColor = (n: string, fb: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || fb;

    const build = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      traces = [];
      const cols = Math.ceil(w / G), rows = Math.ceil(h / G);
      const count = Math.floor((cols * rows) / 55);
      for (let i = 0; i < count; i++) {
        let x = Math.floor(Math.random() * cols), y = Math.floor(Math.random() * rows);
        const pts: [number, number][] = [[x * G, y * G]];
        let dir = Math.floor(Math.random() * 4);
        const steps = 3 + Math.floor(Math.random() * 6);
        for (let s = 0; s < steps; s++) {
          const run = 1 + Math.floor(Math.random() * 5);
          const dx = [1, 0, -1, 0][dir], dy = [0, 1, 0, -1][dir];
          // allow 45° jogs occasionally for a PCB feel
          const diag = Math.random() < 0.25;
          x += dx * run + (diag ? (dy !== 0 ? 1 : 0) * run : 0);
          y += dy * run + (diag ? (dx !== 0 ? 1 : 0) * run : 0);
          pts.push([x * G, y * G]);
          dir = (dir + (Math.random() < 0.5 ? 1 : 3)) % 4;
        }
        const segs: number[] = [];
        let len = 0;
        for (let k = 1; k < pts.length; k++) { const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); segs.push(d); len += d; }
        traces.push({ pts, len, segs });
      }
      packets = traces.filter(() => Math.random() < 0.5).map((t) => ({ t: Math.random(), trace: t, speed: 0.5 + Math.random() * 1.2, hue: Math.random() < 0.5 ? 0 : 1 }));
      glyphs = Array.from({ length: Math.floor((w * h) / 22000) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        c: Math.random() < 0.6 ? (Math.random() < 0.5 ? "0" : "1") : "0x" + Math.floor(Math.random() * 255).toString(16).padStart(2, "0").toUpperCase(),
        a: Math.random(),
      }));
    };

    const posAt = (tr: Trace, t: number): [number, number] => {
      let d = t * tr.len;
      for (let k = 0; k < tr.segs.length; k++) {
        if (d <= tr.segs[k]) {
          const f = d / tr.segs[k];
          return [tr.pts[k][0] + (tr.pts[k + 1][0] - tr.pts[k][0]) * f, tr.pts[k][1] + (tr.pts[k + 1][1] - tr.pts[k][1]) * f];
        }
        d -= tr.segs[k];
      }
      return tr.pts[tr.pts.length - 1];
    };

    const frame = () => {
      if (document.body.dataset.game) { raf = requestAnimationFrame(frame); return; }
      const dark = document.documentElement.classList.contains("dark");
      const a = cssColor("--accent", "#a78bfa"), b = cssColor("--accent-2", "#22d3ee");
      const line = dark ? "rgba(148,163,184,0.10)" : "rgba(71,85,105,0.10)";
      ctx.clearRect(0, 0, w, h);

      // binary / hex glyphs
      ctx.font = "10px ui-monospace, monospace";
      glyphs.forEach((g) => {
        if (!reduce) { g.a += 0.004; if (g.a > 1) { g.a = 0; g.x = Math.random() * w; g.y = Math.random() * h; } }
        ctx.fillStyle = dark ? `rgba(148,163,184,${Math.sin(g.a * Math.PI) * 0.18})` : `rgba(71,85,105,${Math.sin(g.a * Math.PI) * 0.15})`;
        ctx.fillText(g.c, g.x, g.y);
      });

      // traces
      ctx.lineWidth = 1; ctx.strokeStyle = line;
      traces.forEach((tr) => {
        ctx.beginPath(); ctx.moveTo(tr.pts[0][0], tr.pts[0][1]);
        tr.pts.slice(1).forEach((p) => ctx.lineTo(p[0], p[1]));
        ctx.stroke();
        const [ex, ey] = tr.pts[tr.pts.length - 1];
        ctx.fillStyle = line;
        ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeRect(tr.pts[0][0] - 2.5, tr.pts[0][1] - 2.5, 5, 5);
      });

      // packets
      packets.forEach((p) => {
        if (!reduce) { p.t += (p.speed * 1.2) / p.trace.len; if (p.t > 1) p.t = 0; }
        const c = p.hue ? b : a;
        for (let k = 0; k < 8; k++) {
          const tt = p.t - k * (6 / p.trace.len);
          if (tt < 0) break;
          const [x, y] = posAt(p.trace, tt);
          ctx.globalAlpha = (1 - k / 8) * (dark ? 0.8 : 0.55);
          ctx.fillStyle = c;
          ctx.beginPath(); ctx.arc(x, y, k === 0 ? 2.2 : 1.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
      if (!reduce) raf = requestAnimationFrame(frame);
    };

    build(); frame();
    const onResize = () => { cancelAnimationFrame(raf); build(); frame(); };
    window.addEventListener("resize", onResize);
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden) frame(); };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-20 size-full" />
      {/* scanlines + vignette */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 opacity-[0.35] [background:repeating-linear-gradient(0deg,transparent_0,transparent_3px,color-mix(in_oklab,var(--fg)_3%,transparent)_3px,color-mix(in_oklab,var(--fg)_3%,transparent)_4px)]" />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 [background:radial-gradient(ellipse_at_center,transparent_50%,var(--bg)_100%)]" />
    </>
  );
}
