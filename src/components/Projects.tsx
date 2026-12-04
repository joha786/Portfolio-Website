"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, BarChart3, Bird, Briefcase, Shirt, Tractor } from "lucide-react";
import { GithubIcon } from "./Icons";
import Reveal, { SectionHeading } from "./Reveal";
import { projects, type Project } from "@/data/profile";

const icons = { briefcase: Briefcase, chart: BarChart3, tractor: Tractor, shirt: Shirt, bird: Bird };

function Cover({ p }: { p: Project }) {
  const Icon = icons[p.icon];
  return (
    <div className="relative h-44 overflow-hidden rounded-xl border border-border" style={{ background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})` }}>
      <div className="absolute inset-x-0 top-0 flex h-7 items-center gap-1.5 bg-black/20 px-3 backdrop-blur-sm">
        <span className="size-2 rounded-full bg-white/60" /><span className="size-2 rounded-full bg-white/40" /><span className="size-2 rounded-full bg-white/25" />
        <span className="ml-2 truncate font-mono text-[10px] text-white/70">{p.live ? p.live.replace(/^https?:\/\//, "").replace(/\/$/, "") : p.category.toLowerCase()}</span>
      </div>
      <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:16px_16px]" />
      <div className="absolute -bottom-8 -right-8 size-40 rounded-full bg-white/15 blur-xl transition-transform duration-700 group-hover:scale-150" />
      <Icon className="absolute left-1/2 top-[58%] size-16 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" strokeWidth={1.5} />
      <div className="absolute bottom-3 left-3 flex gap-1.5">
        {p.live && <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-black">● LIVE</span>}
        <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">{p.category}</span>
      </div>
    </div>
  );
}

function Card({ p }: { p: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(400px circle at ${mx}% ${my}%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 60%)`;

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    ry.set((x - 0.5) * 6); rx.set(-(y - 0.5) * 6);
    mx.set(x * 100); my.set(y * 100);
  };

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      onPointerMove={onMove}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/60"
    >
      <motion.div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: glow }} />
      <Cover p={p} />
      <div className="relative flex flex-1 flex-col px-2 pb-2 pt-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold leading-snug">{p.title}</h3>
          <div className="flex shrink-0 gap-2 pt-0.5 text-muted">
            {p.repo && (<a href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.title} source`} className="transition hover:text-fg"><GithubIcon className="size-5" /></a>)}
            {p.live && (<a href={p.live} target="_blank" rel="noreferrer" aria-label={`${p.title} live`} className="transition hover:text-accent"><ArrowUpRight className="size-5" /></a>)}
          </div>
        </div>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.tags.map((t) => (<span key={t} className="rounded-md border border-border px-2 py-0.5 font-mono text-[11px] text-muted">{t}</span>))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const cats = ["All", ...Array.from(new Set(projects.map((p) => p.category)))];
  const [cat, setCat] = useState("All");
  const shown = projects.filter((p) => cat === "All" || p.category === cat);
  return (
    <section id="projects" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="03. projects" title="Things I've built" />
      <Reveal className="mb-8 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)}
            className={`relative rounded-full px-4 py-2 text-sm transition-colors ${cat === c ? "text-bg" : "border border-border text-muted hover:text-fg"}`}>
            {cat === c && <motion.span layoutId="proj-filter" className="absolute inset-0 -z-10 rounded-full bg-fg" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
            {c}
          </button>
        ))}
      </Reveal>
      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p) => (<Card key={p.title} p={p} />))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
