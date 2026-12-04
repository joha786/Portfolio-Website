"use client";
import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import Reveal from "./Reveal";
import Socials from "./Socials";
import { profile } from "@/data/profile";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  return (
    <section id="contact" className="relative scroll-mt-20 px-5 py-28">
      <Reveal className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-border bg-card px-6 py-16 text-center sm:px-16">
        <div className="absolute -top-24 left-1/2 -z-0 size-72 -translate-x-1/2 rounded-full bg-accent/20 blur-[100px]" />
        <div className="relative">
          <p className="font-mono text-sm text-accent">05. contact</p>
          <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Let&apos;s build something <span className="text-gradient">together</span>.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">My inbox is always open. Whether you have a project, a role, or just want to say hi, I&apos;ll get back to you.</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition hover:scale-[1.03]">
              <Mail className="size-4" /> Say hello
            </a>
            <button onClick={copy} className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 font-mono text-sm transition hover:border-accent">
              {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
              {copied ? "Copied!" : profile.email}
            </button>
          </div>
          <Socials className="mt-8 justify-center" />
        </div>
      </Reveal>
      <footer className="mx-auto mt-16 max-w-6xl text-center text-sm text-muted">
        © {profile.name}. Built with Next.js, Tailwind CSS and Framer Motion.
      </footer>
    </section>
  );
}
