"use client";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Download, MapPin } from "lucide-react";
import Typewriter from "./Typewriter";
import Socials from "./Socials";
import NeuralBackground from "./NeuralBackground";
import Magnetic from "./Magnetic";
import { profile } from "@/data/profile";

const fade = (d: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: d, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden px-5 pt-16">
      <div className="grid-bg absolute inset-0 -z-10" />
      <NeuralBackground />
      <div className="absolute -left-32 top-20 -z-10 size-[420px] rounded-full bg-accent/25 blur-[110px] animate-blob" />
      <div className="absolute -right-24 bottom-10 -z-10 size-[380px] rounded-full bg-accent-2/20 blur-[110px] animate-blob [animation-delay:-7s]" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-[1.4fr_1fr]">
        <div>
          {profile.photo && (
            <motion.img {...fade(0)} src={profile.photo} alt="" className="mb-6 size-24 rounded-3xl object-cover object-top ring-2 ring-accent/50 md:hidden" />
          )}
          <motion.div {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted backdrop-blur">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-emerald-500" /></span>
            {profile.availability}
          </motion.div>

          <motion.h1 {...fade(0.1)} className="mt-6 text-5xl font-bold tracking-tight sm:text-7xl">
            Hi, I&apos;m{" "}
            <span className="inline-flex">
              {profile.shortName.split("").map((c, i) => (
                <motion.span key={i} className="text-gradient inline-block"
                  initial={{ opacity: 0, y: 40, rotateX: -90 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ delay: 0.35 + i * 0.07, type: "spring", stiffness: 200, damping: 14 }}
                  whileHover={{ y: -8, transition: { type: "spring", stiffness: 400 } }}>
                  {c}
                </motion.span>
              ))}
            </span>
            <motion.span className="inline-block origin-[70%_70%]" animate={{ rotate: [0, 18, -8, 18, 0] }} transition={{ delay: 1.2, duration: 1.4 }}>👋</motion.span>
          </motion.h1>

          <motion.p {...fade(0.2)} className="mt-4 h-8 text-xl text-muted sm:text-2xl">
            <Typewriter words={profile.roles} />
          </motion.p>

          <motion.p {...fade(0.3)} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {profile.tagline}
          </motion.p>

          <motion.div {...fade(0.4)} className="mt-3 flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="size-4" /> {profile.location}
          </motion.div>

          <motion.div {...fade(0.5)} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic><a href="#projects" className="group inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition hover:scale-[1.03]">
              View my work <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </a></Magnetic>
            {profile.resume ? (
              <a href={profile.resume} download className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-6 py-3 text-sm font-medium transition hover:border-accent">
                <Download className="size-4" /> Resume
              </a>
            ) : (
              <a href="#contact" className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-6 py-3 text-sm font-medium transition hover:border-accent">
                Get in touch
              </a>
            )}
          </motion.div>

          <motion.div {...fade(0.6)} className="mt-8"><Socials /></motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto hidden aspect-[4/5] w-full max-w-sm md:block"
        >
          <div className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-accent/40 to-accent-2/40 blur-3xl animate-blob" />
          <div className="relative size-full rounded-[2.5rem] bg-gradient-to-br from-accent via-accent-2 to-accent p-[3px] shadow-2xl shadow-accent/20 [animation:float_6s_ease-in-out_infinite]">
            <div className="grid size-full place-items-center overflow-hidden rounded-[2.35rem] bg-card">
              {profile.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.photo} alt={profile.name} className="size-full object-cover object-[50%_30%] transition-transform duration-700 hover:scale-105" />
              ) : (
                <span className="text-gradient text-8xl font-bold">{profile.initials}</span>
              )}
            </div>
          </div>
          <div className="absolute -bottom-5 -left-6 rounded-2xl border border-border bg-card/90 px-4 py-3 shadow-xl backdrop-blur">
            <p className="text-gradient text-2xl font-bold leading-none">3.98</p>
            <p className="mt-1 text-xs text-muted">CGPA at AIUB</p>
          </div>
          <div className="absolute -right-5 top-8 rounded-2xl border border-border bg-card/90 px-4 py-3 shadow-xl backdrop-blur">
            <p className="text-gradient text-2xl font-bold leading-none">4</p>
            <p className="mt-1 text-xs text-muted">research papers</p>
          </div>
        </motion.div>
      </div>

      <a href="#about" aria-label="Scroll down" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted">
        <ArrowDown className="size-5 animate-bounce" />
      </a>
    </section>
  );
}
