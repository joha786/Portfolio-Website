import Reveal, { SectionHeading } from "./Reveal";
import Counter from "./Counter";
import { profile } from "@/data/profile";

export default function About() {
  return (
    <section id="about" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="01. about" title="A little about me" />
      <div className="grid gap-12 md:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5 text-lg leading-relaxed text-muted">
          {profile.bio.map((p, i) => (<Reveal key={i} delay={i * 0.1}><p>{p}</p></Reveal>))}
        </div>
        <div className="grid grid-cols-3 gap-4 md:grid-cols-1">
          {profile.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.1}>
              <div className="rounded-2xl border border-border bg-card p-5 transition hover:border-accent/60">
                <div className="text-gradient text-3xl font-bold sm:text-4xl"><Counter value={s.value} /></div>
                <div className="mt-1 text-sm text-muted">{s.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
