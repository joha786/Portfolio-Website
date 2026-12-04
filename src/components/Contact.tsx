"use client";
import { useEffect, useState } from "react";
import { Check, Clock, Copy, Send } from "lucide-react";
import Reveal from "./Reveal";
import Socials from "./Socials";
import Magnetic from "./Magnetic";
import { profile } from "@/data/profile";

function DhakaClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const time = now?.toLocaleTimeString("en-US", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const hour = now ? Number(now.toLocaleString("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", hour12: false })) : 12;
  const status = hour >= 1 && hour < 8 ? "Probably asleep 😴" : hour < 18 ? "Likely in class or coding 💻" : "Probably training a model 🧠";
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-bg/60 p-4 text-left">
      <div className="grid size-11 place-items-center rounded-xl bg-gradient-to-br from-accent/20 to-accent-2/20 text-accent"><Clock className="size-5" /></div>
      <div>
        <p className="font-mono text-lg font-semibold tabular-nums" suppressHydrationWarning>{time ?? "--:--:--"} <span className="text-xs font-normal text-muted">in Dhaka</span></p>
        <p className="text-sm text-muted">{status}</p>
      </div>
    </div>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Hello from ${form.name || "your portfolio"}`);
    const body = encodeURIComponent(`${form.message}\n\n${form.name}${form.email ? ` (${form.email})` : ""}`);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  };
  const input = "w-full rounded-xl border border-border bg-bg/60 px-4 py-3 text-sm outline-none transition placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15";

  return (
    <section id="contact" className="relative scroll-mt-20 px-5 py-28">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-card p-6 sm:p-12">
        <div className="absolute -left-20 -top-24 size-80 rounded-full bg-accent/20 blur-[100px]" />
        <div className="absolute -bottom-24 -right-20 size-80 rounded-full bg-accent-2/15 blur-[100px]" />
        <div className="relative grid gap-12 lg:grid-cols-2">
          <div>
            <p className="font-mono text-sm text-accent">10. contact</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Let&apos;s build something <span className="text-gradient">together</span>.</h2>
            <p className="mt-5 max-w-md text-lg text-muted">Research collaboration, internship, or a project idea? My inbox is always open and I reply quickly.</p>
            <div className="mt-8 space-y-4">
              <button onClick={copy} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-bg/60 p-4 text-left transition hover:border-accent">
                <span className="truncate font-mono text-sm">{profile.email}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">{copied ? <><Check className="size-4 text-emerald-500" /> Copied</> : <><Copy className="size-4" /> Copy</>}</span>
              </button>
              <DhakaClock />
            </div>
            <Socials className="mt-8" />
          </div>
          <form onSubmit={send} className="space-y-4 rounded-2xl border border-border bg-bg/40 p-6 backdrop-blur">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm"><span className="text-muted">Name</span>
                <input required className={input} placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label className="space-y-1.5 text-sm"><span className="text-muted">Email</span>
                <input type="email" className={input} placeholder="you@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            </div>
            <label className="block space-y-1.5 text-sm"><span className="text-muted">Message</span>
              <textarea required rows={5} className={`${input} resize-none`} placeholder="Hi Joha, I'd love to talk about..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
            <Magnetic strength={0.15}>
              <button type="submit" className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-2 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition hover:shadow-accent/40">
                Send message <Send className="size-4 transition group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
            </Magnetic>
            <p className="text-xs text-muted">Opens your email app with the message ready to send.</p>
          </form>
        </div>
      </Reveal>
      <footer className="mx-auto mt-16 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-border pt-8 text-sm text-muted sm:flex-row">
        <p>© {profile.name} · Made with 💜 in Dhaka</p>
        <p className="font-mono text-xs">Press <kbd className="rounded border border-border px-1.5 py-0.5">Ctrl</kbd> + <kbd className="rounded border border-border px-1.5 py-0.5">K</kbd> to explore</p>
      </footer>
    </section>
  );
}
