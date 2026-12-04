"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SectionHeading } from "./Reveal";
import Reveal from "./Reveal";
import { openGame } from "./game/SignalHunter";
import { setAccent, ACCENTS } from "./AccentPicker";
import { achievements, experience, profile, projects, publications, skills } from "@/data/profile";

type Line = { kind: "in" | "out"; node: ReactNode };

const C = ({ children, c = "text-accent" }: { children: ReactNode; c?: string }) => <span className={c}>{children}</span>;

const HELP: [string, string][] = [
  ["help", "list commands"], ["whoami", "short intro"], ["about", "full bio"], ["neofetch", "system summary"],
  ["skills", "tech stack"], ["projects", "things I've built"], ["papers", "research publications"],
  ["education", "degrees & awards"], ["contact", "how to reach me"], ["goto <section>", "scroll to a section"],
  ["play", "launch Signal Hunter"], ["theme <dark|light>", "switch theme"], ["accent <name>", `colour: ${Object.keys(ACCENTS).join(", ")}`],
  ["resume", "open my resume (PDF)"], ["date", "current date & time"], ["clear", "clear the screen"],
];

function run(raw: string): ReactNode | "clear" {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ").toLowerCase();
  switch ((cmd || "").toLowerCase()) {
    case "": return null;
    case "help": return <div className="grid gap-x-6 sm:grid-cols-2">{HELP.map(([c, d]) => <div key={c}><C>{c.padEnd(18, " ")}</C><span className="text-white/50">{d}</span></div>)}</div>;
    case "whoami": return <>{profile.name}: {profile.title}. {profile.availability}.</>;
    case "about": return <div className="space-y-2">{profile.bio.map((b, i) => <p key={i}>{b}</p>)}</div>;
    case "neofetch": return (
      <div className="flex flex-col gap-4 sm:flex-row">
        <pre className="text-accent leading-tight">{` ┌──────────┐
 │  ◉    ◉  │
 │    ──    │
 │  ╲____╱  │
 └──┬────┬──┘
  ┌─┴────┴─┐
  │  ${profile.initials}   │
  └────────┘`}</pre>
        <div>
          <p><C>joha</C>@<C c="text-cyan-300">portfolio</C></p>
          <p className="text-white/40">-----------------</p>
          <p><C>OS</C>: Human 2.0 (researcher edition)</p>
          <p><C>Uni</C>: AIUB · CSE &apos;27</p>
          <p><C>CGPA</C>: 3.98 / 4.00</p>
          <p><C>Papers</C>: {publications.length}</p>
          <p><C>Projects</C>: {projects.length}</p>
          <p><C>Kernel</C>: PyTorch · TensorFlow · OpenCV</p>
          <p><C>Shell</C>: Python, C++, R, JS</p>
          <p className="mt-1 flex gap-1">{["bg-violet-500", "bg-cyan-400", "bg-emerald-400", "bg-amber-400", "bg-rose-500", "bg-sky-500"].map((c) => <span key={c} className={`inline-block size-3 ${c}`} />)}</p>
        </div>
      </div>
    );
    case "skills": return <div className="space-y-1">{skills.map((g) => <p key={g.group}><C>{g.group}:</C> {g.items.join(", ")}</p>)}</div>;
    case "projects": case "ls": return <div className="space-y-1">{projects.map((p) => <p key={p.title}><C c="text-cyan-300">▸ {p.title}</C> <span className="text-white/50">[{p.tags.join(", ")}]</span> {p.live && <a className="underline" href={p.live} target="_blank" rel="noreferrer">live</a>} {p.repo && <a className="underline" href={p.repo} target="_blank" rel="noreferrer">code</a>}</p>)}</div>;
    case "papers": case "research": return <div className="space-y-1">{publications.map((p) => <p key={p.title}><C c="text-amber-300">[{p.status}]</C> {p.title} <span className="text-white/50">· {p.venue}</span></p>)}</div>;
    case "education": return <div className="space-y-1">{experience.map((e) => <p key={e.role}><C>{e.period}</C> {e.role} · {e.org}</p>)}{achievements.map((a) => <p key={a.title}><C c="text-amber-300">★</C> {a.title}</p>)}</div>;
    case "contact": case "socials": return <div><p><C>email</C>    <a className="underline" href={`mailto:${profile.email}`}>{profile.email}</a></p><p><C>github</C>   <a className="underline" href={profile.socials.github} target="_blank" rel="noreferrer">{profile.socials.github}</a></p><p><C>linkedin</C> <a className="underline" href={profile.socials.linkedin} target="_blank" rel="noreferrer">{profile.socials.linkedin}</a></p></div>;
    case "goto": case "cd": {
      const id = arg.replace(/^#/, "");
      const el = id && document.getElementById(id === "game" ? "arcade" : id);
      if (!el) return <>Unknown section. Try: about, projects, research, skills, github, education, arcade, contact</>;
      setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      return <>Navigating to #{id}...</>;
    }
    case "play": case "game": setTimeout(openGame, 150); return <>Launching Signal Hunter... good luck 🎮</>;
    case "theme": {
      const d = arg === "dark" ? true : arg === "light" ? false : !document.documentElement.classList.contains("dark");
      document.documentElement.classList.toggle("dark", d);
      try { localStorage.setItem("theme", d ? "dark" : "light"); } catch {}
      return <>Theme set to {d ? "dark" : "light"}.</>;
    }
    case "accent": {
      if (!(arg in ACCENTS)) return <>Pick one of: {Object.keys(ACCENTS).join(", ")}</>;
      setAccent(arg as keyof typeof ACCENTS); return <>Accent set to {arg}.</>;
    }
    case "date": return <>{new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "medium" })}</>;
    case "resume": case "cv": setTimeout(() => window.open(profile.resume, "_blank"), 300); return <>Opening resume... 📄</>;
    case "clear": return "clear";
    case "sudo":
      if (!arg.includes("hire")) return <>Nice try. This incident will be reported. 😄</>;
      setTimeout(() => { window.location.href = `mailto:${profile.email}?subject=Let's work together`; }, 800);
      return <><C c="text-emerald-300">Permission granted ✓</C> Excellent decision. Opening email...</>;
    case "rm": return <>Permission denied: research is permanent.</>;
    case "exit": return <>There is no escape. Try <C>play</C> instead.</>;
    case "hello": case "hi": return <>Hey there! 👋 Type <C>help</C> to see what I can do.</>;
    default: return <>command not found: {cmd}. Type <C>help</C> for a list.</>;
  }
}

const SUGGEST = ["help", "neofetch", "projects", "papers", "resume", "play", "sudo hire-joha"];

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", node: <>Welcome to <C>joha-os</C> v1.0. Type <C>help</C> to get started, or tap a command below.</> },
  ]);
  const [value, setValue] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" }); }, [lines]);

  const exec = (cmd: string) => {
    const out = run(cmd);
    setHist((h) => [cmd, ...h].slice(0, 30)); setHi(-1); setValue("");
    if (out === "clear") { setLines([]); return; }
    setLines((l) => [...l, { kind: "in", node: cmd }, ...(out ? [{ kind: "out" as const, node: out }] : [])]);
  };

  const complete = () => {
    const all = [...HELP.map(([c]) => c.split(" ")[0]), "sudo"];
    const m = all.filter((c) => c.startsWith(value.toLowerCase()));
    if (m.length === 1) setValue(m[0] + " ");
  };

  return (
    <section id="terminal" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="07. terminal" title="Explore from the command line" />
      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-border bg-[#0b0b10] font-mono text-[13px] text-white/85 shadow-2xl shadow-accent/10" onClick={() => input.current?.focus({ preventScroll: true })}>
          <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
            <span className="size-3 rounded-full bg-rose-500/80" /><span className="size-3 rounded-full bg-amber-400/80" /><span className="size-3 rounded-full bg-emerald-400/80" />
            <span className="ml-3 text-xs text-white/40">joha@portfolio: ~</span>
          </div>
          <div ref={box} className="h-80 space-y-2 overflow-y-auto p-4 sm:h-96">
            {lines.map((l, i) => (
              <div key={i} className="whitespace-pre-wrap break-words">
                {l.kind === "in" ? <><span className="text-emerald-400">➜</span> <span className="text-cyan-300">~</span> {l.node}</> : <div className="text-white/75">{l.node}</div>}
              </div>
            ))}
            <form onSubmit={(e) => { e.preventDefault(); exec(value); }} className="flex items-center gap-2">
              <span className="text-emerald-400">➜</span><span className="text-cyan-300">~</span>
              <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} spellCheck={false} autoComplete="off" aria-label="Terminal input"
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") { e.preventDefault(); const n = Math.min(hi + 1, hist.length - 1); if (hist[n] !== undefined) { setHi(n); setValue(hist[n]); } }
                  if (e.key === "ArrowDown") { e.preventDefault(); const n = hi - 1; setHi(Math.max(n, -1)); setValue(n >= 0 ? hist[n] : ""); }
                  if (e.key === "Tab") { e.preventDefault(); complete(); }
                }}
                className="flex-1 bg-transparent caret-accent outline-none" placeholder="type a command..." />
            </form>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-white/10 px-4 py-3">
            {SUGGEST.map((s) => (
              <button key={s} onClick={(e) => { e.stopPropagation(); exec(s); }} className="rounded-md border border-white/10 px-2.5 py-1 text-xs text-white/60 transition hover:border-accent hover:text-white">{s}</button>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
