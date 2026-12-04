"use client";
import { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "./Icons";
import Reveal, { SectionHeading } from "./Reveal";
import { projects, type Project } from "@/data/profile";

function Card({ p, i }: { p: Project; i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 20 });
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(400px circle at ${mx}% ${my}%, color-mix(in oklab, var(--accent) 18%, transparent), transparent 60%)`;

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    ry.set((x - 0.5) * 8);
    rx.set(-(y - 0.5) * 8);
    mx.set(x * 100);
    my.set(y * 100);
  };
  const reset = () => { rx.set(0); ry.set(0); };

  return (
    <Reveal delay={(i % 2) * 0.1} className={p.featured ? "md:col-span-3" : "md:col-span-2"}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-7 transition-colors hover:border-accent/60"
      >
        <motion.div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: glow }} />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            {p.featured && <span className="mb-2 inline-block font-mono text-xs text-accent">featured</span>}
            <h3 className="text-xl font-semibold">{p.title}</h3>
          </div>
          <div className="flex gap-2 text-muted">
            {p.repo && (<a href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.title} source`} className="transition hover:text-fg"><GithubIcon className="size-5" /></a>)}
            {p.live && (<a href={p.live} target="_blank" rel="noreferrer" aria-label={`${p.title} live`} className="transition hover:text-accent"><ArrowUpRight className="size-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></a>)}
          </div>
        </div>
        <p className="relative mt-3 flex-1 leading-relaxed text-muted">{p.description}</p>
        <div className="relative mt-6 flex flex-wrap gap-2">
          {p.tags.map((t) => (<span key={t} className="font-mono text-xs text-muted">#{t}</span>))}
        </div>
      </motion.div>
    </Reveal>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="03. projects" title="Things I've built" />
      <div className="grid gap-5 md:grid-cols-6">
        {projects.map((p, i) => (<Card key={p.title} p={p} i={i} />))}
      </div>
    </section>
  );
}
