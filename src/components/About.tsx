"use client";
import { motion } from "framer-motion";
import Reveal, { SectionHeading } from "./Reveal";
import Counter from "./Counter";
import { profile } from "@/data/profile";

function PhotoStack() {
  const [front, back] = profile.gallery;
  return (
    <div className="group relative mx-auto aspect-[4/5] w-full max-w-sm">
      <motion.div
        initial={{ opacity: 0, rotate: 0 }} whileInView={{ opacity: 1, rotate: 8 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
        className="absolute inset-0 overflow-hidden rounded-3xl border-4 border-card shadow-xl transition-transform duration-500 group-hover:translate-x-8 group-hover:rotate-[14deg]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={back} alt="" className="size-full object-cover object-top" loading="lazy" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.15 }}
        className="absolute inset-0 -rotate-3 overflow-hidden rounded-3xl border-4 border-card shadow-2xl transition-transform duration-500 group-hover:-translate-x-6 group-hover:-rotate-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={front} alt={`${profile.name} on campus`} className="size-full object-cover object-[50%_35%]" loading="lazy" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16">
          <p className="font-mono text-xs text-white/80">🎓 American International University-Bangladesh</p>
          <p className="mt-1 font-semibold text-white">AIUB · CSE &apos;27</p>
        </div>
      </motion.div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="01. about" title="A little about me" />
      <div className="grid items-center gap-16 md:grid-cols-[1fr_1.3fr]">
        <PhotoStack />
        <div>
          <div className="space-y-5 text-lg leading-relaxed text-muted">
            {profile.bio.map((p, i) => (<Reveal key={i} delay={i * 0.1}><p>{p}</p></Reveal>))}
          </div>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {profile.stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.1}>
                <div className="rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-accent/60">
                  <div className="text-gradient text-3xl font-bold sm:text-4xl"><Counter value={s.value} /></div>
                  <div className="mt-1 text-xs text-muted sm:text-sm">{s.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
