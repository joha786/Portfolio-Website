"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Command, FileText, Menu, X } from "lucide-react";
import { openCommandMenu } from "./CommandMenu";
import ThemeToggle from "./ThemeToggle";
import AccentPicker from "./AccentPicker";
import { profile } from "@/data/profile";

const links = ["about", "projects", "research", "skills", "education", "contact"];

export default function Nav() {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => { window.removeEventListener("scroll", onScroll); obs.disconnect(); };
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "border-b border-border/60 bg-bg/70 backdrop-blur-xl" : ""}`}>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <a href="#" className="font-mono text-lg font-semibold">
          <span className="text-gradient">{profile.shortName.toLowerCase()}</span>
          <span className="text-muted">.dev</span>
        </a>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((id) => (
            <li key={id}>
              <a href={`#${id}`} className={`relative rounded-full px-4 py-2 text-sm capitalize transition-colors ${active === id ? "text-fg" : "text-muted hover:text-fg"}`}>
                {active === id && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-full bg-card ring-1 ring-border" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                )}
                {id}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <button onClick={openCommandMenu} aria-label="Open command menu"
            className="hidden items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-xs text-muted transition hover:text-fg sm:flex">
            <Command className="size-3.5" /> K
          </button>
          <a href={profile.resume} target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-accent/25 transition hover:scale-105 lg:flex">
            <FileText className="size-3.5" /> Resume
          </a>
          <AccentPicker />
          <ThemeToggle />
          <button className="grid size-9 place-items-center rounded-full border border-border md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-border bg-bg/95 px-5 backdrop-blur-xl md:hidden"
          >
            {links.map((id) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)} className="block py-3 capitalize text-muted hover:text-fg">{id}</a>
              </li>
            ))}
            <li><a href={profile.resume} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-3 font-medium text-accent"><FileText className="size-4" /> Resume (PDF)</a></li>
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
