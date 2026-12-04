"use client";
import { motion } from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { openGame } from "./game/SignalHunter";

export default function FloatingPlay() {
  return (
    <motion.button onClick={openGame} aria-label="Play mini-game"
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.5 }}
      className="group fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-full border border-border bg-card/80 py-2 pl-2 pr-4 text-sm font-medium shadow-lg backdrop-blur-xl transition hover:scale-105 hover:border-accent">
      <span className="relative grid size-8 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-white">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/40" />
        <Gamepad2 className="relative size-4 transition group-hover:rotate-12" />
      </span>
      <span className="hidden sm:inline">Play a game</span>
    </motion.button>
  );
}
