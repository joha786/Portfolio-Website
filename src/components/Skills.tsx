import Reveal, { SectionHeading } from "./Reveal";
import { skills } from "@/data/profile";

export default function Skills() {
  const all = skills.flatMap((s) => s.items);
  return (
    <section id="skills" className="relative scroll-mt-20 py-28">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading eyebrow="05. skills" title="Tools I work with" />
      </div>

      <div className="relative mb-14 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
        <div className="flex w-max animate-marquee gap-4">
          {[...all, ...all].map((s, i) => (
            <span key={i} className="whitespace-nowrap rounded-full border border-border bg-card px-5 py-2 font-mono text-sm text-muted">{s}</span>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-5 px-5 md:grid-cols-2 lg:grid-cols-3">
        {skills.map((g, i) => (
          <Reveal key={g.group} delay={i * 0.1}>
            <div className="group h-full rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-accent/60 hover:shadow-xl hover:shadow-accent/5">
              <h3 className="font-semibold">{g.group}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <span key={s} className="rounded-md bg-accent/10 px-2.5 py-1 text-sm text-accent">{s}</span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
