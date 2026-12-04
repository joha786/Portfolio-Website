"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Palette } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const ACCENTS = {
  violet: ["#7c3aed", "#06b6d4"],
  emerald: ["#059669", "#0ea5e9"],
  rose: ["#e11d48", "#f59e0b"],
  amber: ["#d97706", "#ef4444"],
  sky: ["#0284c7", "#8b5cf6"],
  matrix: ["#16a34a", "#22c55e"],
} as const;

export function setAccent(name: keyof typeof ACCENTS) {
  if (name === "violet") document.documentElement.removeAttribute("data-accent");
  else document.documentElement.setAttribute("data-accent", name);
  try { localStorage.setItem("accent", name); } catch {}
}

export default function AccentPicker() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Change accent colour"
        className="grid size-9 place-items-center rounded-full border border-border bg-card/60 text-muted transition hover:scale-105 hover:text-fg">
        <Palette className="size-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.95 }}
            className="absolute right-0 top-11 z-50 w-48 rounded-2xl border border-border bg-bg/95 p-3 shadow-xl backdrop-blur-xl">
            <p className="mb-2 text-xs text-muted">Accent colour</p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(ACCENTS) as (keyof typeof ACCENTS)[]).map((k) => (
                <button key={k} onClick={() => setAccent(k)} title={k} aria-label={`${k} accent`}
                  className="group flex flex-col items-center gap-1 rounded-lg p-1.5 text-[10px] capitalize text-muted hover:bg-card hover:text-fg">
                  <span className="size-7 rounded-full ring-2 ring-border transition group-hover:scale-110" style={{ background: `linear-gradient(135deg, ${ACCENTS[k][0]}, ${ACCENTS[k][1]})` }} />
                  {k}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
