import { Award } from "lucide-react";
import Reveal, { SectionHeading } from "./Reveal";
import { achievements, experience } from "@/data/profile";

export default function Experience() {
  return (
    <section id="education" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="08. education" title="Education & achievements" />
      <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr]">
        <ol className="relative border-l border-border pl-8">
          {experience.map((e, i) => (
            <li key={i} className="relative mb-12 last:mb-0">
              <Reveal delay={i * 0.05}>
                <span className="absolute -left-[39px] top-1.5 size-3.5 rounded-full border-2 border-bg bg-gradient-to-br from-accent to-accent-2 ring-4 ring-accent/15" />
                <p className="font-mono text-sm text-accent">{e.period}</p>
                <h3 className="mt-1 text-xl font-semibold">{e.role}</h3>
                <p className="text-muted">{e.org}</p>
                <ul className="mt-3 space-y-2 text-muted">
                  {e.points.map((pt, j) => (<li key={j} className="flex gap-2"><span className="text-accent">▹</span>{pt}</li>))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="space-y-4">
          {achievements.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.07}>
              <div className="flex gap-4 rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-accent/60">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-accent/20 to-accent-2/20 text-accent">
                  <Award className="size-5" />
                </div>
                <div>
                  <h4 className="font-medium leading-snug">{a.title}</h4>
                  <p className="mt-0.5 text-sm text-muted">{a.org}</p>
                  <p className="mt-1 font-mono text-xs text-accent">{a.date}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
