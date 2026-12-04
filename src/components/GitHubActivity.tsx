"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, GitFork, Star } from "lucide-react";
import { GithubIcon } from "./Icons";
import Reveal, { SectionHeading } from "./Reveal";
import { profile } from "@/data/profile";

type Repo = { name: string; description: string | null; language: string | null; stargazers_count: number; forks_count: number; html_url: string; pushed_at: string; fork: boolean };
type User = { public_repos: number; followers: number; avatar_url: string; created_at: string };

const langColor: Record<string, string> = {
  Python: "#3572A5", JavaScript: "#f1e05a", TypeScript: "#3178c6", PHP: "#4F5D95", "C#": "#178600",
  R: "#198CE7", HTML: "#e34c26", CSS: "#563d7c", Java: "#b07219", "C++": "#f34b7d", "Jupyter Notebook": "#DA5B0B",
};

const username = profile.socials.github.replace(/\/$/, "").split("/").pop() || "";

function timeAgo(iso: string) {
  const d = (Date.now() - new Date(iso).getTime()) / 86400000;
  if (d < 1) return "today";
  if (d < 30) return `${Math.floor(d)}d ago`;
  if (d < 365) return `${Math.floor(d / 30)}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}

export default function GitHubActivity() {
  const [user, setUser] = useState<User | null>(null);
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!username) return;
    Promise.all([
      fetch(`https://api.github.com/users/${username}`).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`).then((r) => (r.ok ? r.json() : Promise.reject())),
    ]).then(([u, r]) => { setUser(u); setRepos((r as Repo[]).filter((x) => !x.fork)); }).catch(() => setFailed(true));
  }, []);

  const langs = (() => {
    if (!repos) return [];
    const c: Record<string, number> = {};
    repos.forEach((r) => r.language && (c[r.language] = (c[r.language] || 0) + 1));
    const total = Object.values(c).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ name: k, pct: (v / total) * 100 }));
  })();

  return (
    <section id="github" className="relative mx-auto max-w-6xl scroll-mt-20 px-5 py-28">
      <SectionHeading eyebrow="06. open source" title="Live from GitHub" />

      <Reveal>
        <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
          <div className="rounded-3xl border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <GithubIcon className="size-8" />
              <div>
                <p className="font-semibold">@{username}</p>
                <p className="text-xs text-muted">Updated live from the GitHub API</p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[{ v: user?.public_repos, l: "Public repos" }, { v: user?.followers, l: "Followers" }].map((s) => (
                <div key={s.l} className="rounded-2xl border border-border bg-bg/60 p-4">
                  <p className="text-gradient text-3xl font-bold">{s.v ?? (failed ? "–" : <span className="inline-block h-7 w-10 animate-pulse rounded bg-border" />)}</p>
                  <p className="text-xs text-muted">{s.l}</p>
                </div>
              ))}
            </div>
            <a href={profile.socials.github} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
              View full profile <ArrowUpRight className="size-4" />
            </a>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6">
            <p className="text-sm font-medium">Most used languages</p>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-border">
              {langs.map((l, i) => (
                <motion.div key={l.name} initial={{ width: 0 }} whileInView={{ width: `${l.pct}%` }} viewport={{ once: true }}
                  transition={{ duration: 1, delay: i * 0.1, ease: "easeOut" }} style={{ background: langColor[l.name] || "var(--accent)" }} />
              ))}
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {langs.map((l) => (
                <li key={l.name} className="flex items-center gap-2 text-muted">
                  <span className="size-2.5 rounded-full" style={{ background: langColor[l.name] || "var(--accent)" }} />
                  {l.name} <span className="font-mono text-xs">{l.pct.toFixed(0)}%</span>
                </li>
              ))}
              {!repos && !failed && Array.from({ length: 4 }).map((_, i) => <li key={i} className="h-4 w-20 animate-pulse rounded bg-border" />)}
              {failed && <li className="text-muted">GitHub is taking a break. Check back soon.</li>}
            </ul>
          </div>
        </div>
      </Reveal>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(repos ?? Array.from({ length: failed ? 0 : 6 })).slice(0, 6).map((r, i) =>
          r ? (
            <Reveal key={(r as Repo).name} delay={i * 0.05}>
              <a href={(r as Repo).html_url} target="_blank" rel="noreferrer"
                className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:border-accent/60">
                <div className="flex items-center justify-between">
                  <p className="truncate font-mono text-sm font-semibold group-hover:text-accent">{(r as Repo).name}</p>
                  <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted">{(r as Repo).description || "No description yet."}</p>
                <div className="mt-4 flex items-center gap-4 text-xs text-muted">
                  {(r as Repo).language && (<span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: langColor[(r as Repo).language!] || "var(--accent)" }} />{(r as Repo).language}</span>)}
                  <span className="flex items-center gap-1"><Star className="size-3" />{(r as Repo).stargazers_count}</span>
                  <span className="flex items-center gap-1"><GitFork className="size-3" />{(r as Repo).forks_count}</span>
                  <span className="ml-auto">{timeAgo((r as Repo).pushed_at)}</span>
                </div>
              </a>
            </Reveal>
          ) : (
            <div key={i} className="h-36 animate-pulse rounded-2xl border border-border bg-card" />
          )
        )}
      </div>
    </section>
  );
}
