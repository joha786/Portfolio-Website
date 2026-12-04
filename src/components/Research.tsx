"use client";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, FileText, Quote } from "lucide-react";
import { useState } from "react";
import Reveal, { SectionHeading } from "./Reveal";
import { profile, publications, type Publication } from "@/data/profile";

const statusStyle: Record<Publication["status"], string> = {
  Published: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/30",
  Conference: "bg-accent-2/10 text-cyan-700 dark:text-accent-2 ring-accent-2/30",
  "Under review": "bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-amber-500/30",
};

function bibtex(p: Publication) {
  const first = p.authors.split(",")[0].trim().split(" ").pop()!.toLowerCase();
  const word = p.title.split(/[^A-Za-z]/).find((w) => w.length > 3)!.toLowerCase();
  const authors = p.authors.replace(/ et al\.?/, " and others").split(",").map((a) => a.trim()).join(" and ");
  const journal = p.venue.includes("Access");
  return `@${journal ? "article" : "inproceedings"}{${first}${p.year}${word},
  title     = {${p.title}},
  author    = {${authors}},
  ${journal ? "journal" : "booktitle"} = {${p.venue}},
  year      = {${p.year}},${p.link?.includes("doi.org") ? `\n  doi       = {${p.link.replace("https://doi.org/", "")}},` : ""}${p.status === "Under review" ? "\n  note      = {Under review}," : ""}
}`;
}

function CiteButton({ p }: { p: Publication }) {
  const [done, setDone] = useState(false);
  return (
    <button onClick={() => { navigator.clipboard?.writeText(bibtex(p)).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); }).catch(() => {}); }}
      className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted transition hover:border-accent hover:text-accent">
      {done ? <><Check className="size-3.5 text-emerald-500" /> BibTeX copied</> : <><Quote className="size-3.5" /> Cite</>}
    </button>
  );
}

function Authors({ text }: { text: string }) {
  const parts = text.split(profile.name);
  return (
    <p className="text-sm text-muted">
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className="font-semibold text-fg underline decoration-accent/60 underline-offset-4">{profile.name}</span>}
        </span>
      ))}
    </p>
  );
}

export default function Research() {
  return (
    <section id="research" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="04. research" title="Research & publications" />
      <div className="space-y-6">
        {publications.map((p, i) => (
          <Reveal key={p.title} delay={0.05 * i}>
            <motion.article
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-colors hover:border-accent/60 sm:p-8"
            >
              <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-accent to-accent-2 opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-full px-2.5 py-1 font-medium ring-1 ${statusStyle[p.status]}`}>{p.status === "Conference" ? "Conference paper" : p.status}</span>
                <span className="font-mono text-muted">{p.venue} · {p.year}</span>
              </div>
              <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_auto]">
                <div>
                  <h3 className="text-lg font-semibold leading-snug sm:text-xl">
                    {p.link ? (
                      <a href={p.link} target="_blank" rel="noreferrer" className="transition hover:text-accent">
                        {p.title}
                        <ArrowUpRight className="ml-1 inline size-4 align-baseline opacity-60" />
                      </a>
                    ) : p.title}
                  </h3>
                  <div className="mt-2"><Authors text={p.authors} /></div>
                  <p className="mt-4 leading-relaxed text-muted">{p.summary}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {p.tags.map((t) => (<span key={t} className="rounded-md bg-accent/10 px-2.5 py-1 text-xs text-accent">{t}</span>))}
                    <span className="ml-auto" />
                    <CiteButton p={p} />
                    {p.link && (
                      <a href={p.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
                        <FileText className="size-4" /> Read paper
                      </a>
                    )}
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-3 self-start lg:w-64 lg:grid-cols-1">
                  {p.highlights.map((h) => (
                    <div key={h.label} className="rounded-xl border border-border bg-bg/60 px-4 py-3">
                      <dt className="text-gradient text-xl font-bold sm:text-2xl">{h.value}</dt>
                      <dd className="text-xs leading-tight text-muted">{h.label}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
