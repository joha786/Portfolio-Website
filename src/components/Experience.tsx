import Reveal, { SectionHeading } from "./Reveal";
import { experience } from "@/data/profile";

export default function Experience() {
  return (
    <section id="experience" className="relative mx-auto max-w-4xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="04. experience" title="Where I've been" />
      <ol className="relative border-l border-border pl-8">
        {experience.map((e, i) => (
          <li key={i} className="mb-12 last:mb-0">
            <Reveal delay={i * 0.05}>
              <span className="absolute -left-[7px] mt-1.5 size-3.5 rounded-full border-2 border-bg bg-gradient-to-br from-accent to-accent-2 ring-4 ring-accent/15" />
              <p className="font-mono text-sm text-accent">{e.period}</p>
              <h3 className="mt-1 text-xl font-semibold">{e.role} <span className="text-muted">· {e.org}</span></h3>
              <ul className="mt-3 space-y-2 text-muted">
                {e.points.map((pt, j) => (<li key={j} className="flex gap-2"><span className="text-accent">▹</span>{pt}</li>))}
              </ul>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
