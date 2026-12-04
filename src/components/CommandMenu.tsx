"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Command, Copy, FileText, Gamepad2, Moon, Search } from "lucide-react";
import { openGame } from "./game/SignalHunter";
import { useEffect, useMemo, useRef, useState } from "react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { profile } from "@/data/profile";

type Item = { label: string; hint: string; icon: React.ComponentType<{ className?: string }>; run: () => void };

export function openCommandMenu() {
  window.dispatchEvent(new Event("open-command-menu"));
}

export default function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const items: Item[] = useMemo(() => {
    const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    return [
      ...["about", "focus", "projects", "research", "skills", "github", "terminal", "education", "arcade", "contact"].map((id) => ({
        label: id === "focus" ? "What I do" : id === "github" ? "GitHub activity" : id === "arcade" ? "Arcade" : id[0].toUpperCase() + id.slice(1),
        hint: "Jump to section", icon: ArrowRight, run: go(id),
      })),
      { label: "View resume", hint: "PDF", icon: FileText, run: () => window.open(profile.resume, "_blank") },
      { label: "Play Signal Hunter", hint: "Mini-game", icon: Gamepad2, run: openGame },
      { label: "Toggle theme", hint: "Light / dark", icon: Moon, run: () => {
        const d = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", d);
        try { localStorage.setItem("theme", d ? "dark" : "light"); } catch {}
      } },
      { label: "Copy email", hint: profile.email, icon: Copy, run: () => { navigator.clipboard?.writeText(profile.email).catch(() => {}); } },
      { label: "Open GitHub", hint: "github.com/joha786", icon: GithubIcon, run: () => window.open(profile.socials.github, "_blank") },
      { label: "Open LinkedIn", hint: "LinkedIn profile", icon: LinkedinIcon, run: () => window.open(profile.socials.linkedin, "_blank") },
    ];
  }, []);

  const filtered = items.filter((i) => (i.label + i.hint).toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setQ(""); setSel(0); setOpen((o) => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => { setQ(""); setSel(0); setOpen(true); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-menu", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-command-menu", onOpen); };
  }, []);


  const run = (i: Item) => { setOpen(false); setTimeout(i.run, 50); };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/40 px-4 pt-[15vh] backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="size-4 text-muted" />
              <input ref={input} autoFocus value={q} placeholder="Type a command or search..."
                onChange={(e) => { setQ(e.target.value); setSel(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, filtered.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                  if (e.key === "Enter" && filtered[sel]) run(filtered[sel]);
                }}
                className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-muted" />
              <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted">ESC</kbd>
            </div>
            <ul className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No results</li>}
              {filtered.map((it, i) => (
                <li key={it.label}>
                  <button onMouseEnter={() => setSel(i)} onClick={() => run(it)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${sel === i ? "bg-accent/10 text-fg" : "text-muted"}`}>
                    <it.icon className={`size-4 ${sel === i ? "text-accent" : ""}`} />
                    <span className="flex-1">{it.label}</span>
                    <span className="truncate text-xs text-muted">{it.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 border-t border-border px-4 py-2 text-[11px] text-muted">
              <Command className="size-3" /> K to toggle · ↑↓ to navigate · ↵ to select
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
