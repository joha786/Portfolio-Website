"use client";
import { motion } from "framer-motion";
import { Gamepad2, Play } from "lucide-react";
import Reveal from "./Reveal";
import { openGame } from "./game/SignalHunter";

const dots = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 92 + 4}%`, top: `${(i * 53) % 80 + 10}%`, noise: i % 5 === 0, d: (i % 7) * 0.4, s: 14 + (i % 4) * 8,
}));

export default function Arcade() {
  return (
    <section id="arcade" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-[#07070c] p-8 text-white sm:p-14">
          <div className="absolute inset-0 opacity-60">
            {dots.map((d, i) => (
              <motion.span key={i} className={`absolute rounded-full ${d.noise ? "bg-red-500/70" : i % 2 ? "bg-violet-400 shadow-[0_0_20px_#8b5cf6]" : "bg-cyan-300 shadow-[0_0_20px_#22d3ee]"}`}
                style={{ left: d.left, top: d.top, width: d.s, height: d.s }}
                animate={{ scale: [0, 1, 1, 0], opacity: [0, 1, 1, 0] }} transition={{ duration: 3, repeat: Infinity, delay: d.d, repeatDelay: 1 }} />
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#07070c] via-[#07070c]/80 to-transparent" />
          <div className="relative max-w-lg">
            <p className="flex items-center gap-2 font-mono text-sm text-violet-300"><Gamepad2 className="size-4" /> 09. take a break</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Can you out-train <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">my model?</span></h2>
            <p className="mt-4 text-lg text-white/70">A full mini-game I built for this site: endless epochs, 5 power-ups, 3 difficulty modes, achievements and a leaderboard. Catch the clean data, dodge the noise.</p>
            <button onClick={openGame} className="group mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-black transition hover:scale-105">
              <Play className="size-4 transition group-hover:scale-125" /> Play Signal Hunter
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
