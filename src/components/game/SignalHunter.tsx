"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Heart, Lock, Pause, Play, RotateCcw, Shield, Trophy, Volume2, VolumeX, X, Zap } from "lucide-react";
import { DIFF, Engine, EPOCH_SECONDS, POWERUPS, type Difficulty, type Stats } from "./engine";
import { muted as initialMuted, play, setMuted } from "./sound";

export function openGame() {
  window.dispatchEvent(new Event("open-game"));
}

type Screen = "menu" | "play" | "epoch" | "over";
type Entry = { name: string; score: number; epoch: number; diff: Difficulty; date: string };

const ACHIEVEMENTS = [
  { id: "first", title: "First Gradient", desc: "Score your first points", test: (s: Stats) => s.score > 0 },
  { id: "combo10", title: "Converged", desc: "Reach a x10 combo", test: (s: Stats) => s.maxCombo >= 10 },
  { id: "epoch3", title: "Deep Network", desc: "Reach epoch 3", test: (s: Stats) => s.epoch >= 3 },
  { id: "epoch5", title: "Foundation Model", desc: "Reach epoch 5", test: (s: Stats) => s.epoch >= 5 },
  { id: "power5", title: "Optimizer", desc: "Grab 5 power-ups in one run", test: (s: Stats) => s.powerups >= 5 },
  { id: "score2k", title: "State of the Art", desc: "Score 2,000 points", test: (s: Stats) => s.score >= 2000 },
  { id: "flawless", title: "Zero Loss", desc: "Finish an epoch at 100% accuracy", test: () => false },
  { id: "hard", title: "Hard Mode Hero", desc: "Pass an epoch on Hard", test: () => false },
] as const;

const load = <T,>(k: string, fb: T): T => { try { return JSON.parse(localStorage.getItem(k) || "") as T; } catch { return fb; } };
const save = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

export default function SignalHunter() {
  const [open, setOpen] = useState(false);
  const [screen, setScreen] = useState<Screen>("menu");
  const [tab, setTab] = useState<"how" | "board" | "badges">("how");
  const [diff, setDiff] = useState<Difficulty>("normal");
  const [stats, setStats] = useState<Stats | null>(null);
  const [epochInfo, setEpochInfo] = useState<{ epoch: number; acc: number; passed: boolean; bonus: number } | null>(null);
  const [board, setBoard] = useState<Entry[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [fresh, setFresh] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [mute, setMute] = useState(initialMuted);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const runBadges = useRef<Set<string>>(new Set());
  const [runList, setRunList] = useState<string[]>([]);

  const unlock = useCallback((ids: string[]) => {
    setBadges((prev) => {
      const add = ids.filter((i) => !prev.includes(i));
      if (!add.length) return prev;
      const next = [...prev, ...add];
      save("sh-badges", next);
      setFresh((f) => [...f, ...add]);
      return next;
    });
  }, []);

  useEffect(() => {
    const onOpen = () => {
      setBoard(load<Entry[]>("sh-board", []));
      setBadges(load<string[]>("sh-badges", []));
      setName(load<string>("sh-name", ""));
      setScreen("menu"); setOpen(true);
    };
    window.addEventListener("open-game", onOpen);
    return () => window.removeEventListener("open-game", onOpen);
  }, []);

  const ensureEngine = () => {
    if (engine.current || !canvas.current) return engine.current;
    engine.current = new Engine(canvas.current, {
      onStats: (s) => {
        setStats(s);
        const got = ACHIEVEMENTS.filter((a) => a.test(s)).map((a) => a.id);
        const newOnes = got.filter((g) => !runBadges.current.has(g));
        if (newOnes.length) { newOnes.forEach((g) => runBadges.current.add(g)); setRunList((l) => [...l, ...newOnes]); unlock(newOnes); }
      },
      onEpochEnd: (info) => {
        const extra: string[] = [];
        if (info.passed && info.acc >= 0.999) extra.push("flawless");
        if (info.passed && engine.current?.diff === "hard") extra.push("hard");
        if (extra.length) { extra.forEach((g) => runBadges.current.add(g)); setRunList((l) => [...l, ...extra.filter((x) => !l.includes(x))]); unlock(extra); }
        setEpochInfo(info); setScreen("epoch");
      },
      onGameOver: (s) => { setStats(s); setSaved(false); setScreen("over"); },
      onSound: (n) => play(n),
    });
    return engine.current;
  };

  const start = () => {
    play("click");
    setFresh([]); runBadges.current = new Set(); setRunList([]);
    setScreen("play");
    requestAnimationFrame(() => { const e = ensureEngine(); e?.resize(); e?.start(diff); });
  };
  const nextEpoch = () => { play("click"); setScreen("play"); requestAnimationFrame(() => engine.current?.beginEpoch()); };
  const togglePause = useCallback(() => { const e = engine.current; if (e?.stats && screen === "play") e.pause(!e.stats.paused); }, [screen]);
  const close = useCallback(() => { engine.current?.stop(); setOpen(false); }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === "Escape") { if (screen === "play" && !engine.current?.stats.paused) togglePause(); else close(); }
      if (e.key.toLowerCase() === "p") togglePause();
      if (e.key.toLowerCase() === "m") setMute((m) => { setMuted(!m); return !m; });
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (screen === "menu" || screen === "over") start();
        else if (screen === "epoch") nextEpoch();
      }
    };
    window.addEventListener("keydown", onKey);
    const onResize = () => engine.current?.resize();
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, screen, diff, togglePause, close]);

  useEffect(() => () => engine.current?.stop(), []);
  // canvas element is recreated when the modal re-opens
  useEffect(() => {
    if (!open) { engine.current = null; delete document.body.dataset.game; }
    else document.body.dataset.game = "1";
  }, [open]);

  const submit = () => {
    if (!stats || saved) return;
    const entry: Entry = { name: (name.trim() || "Anonymous").slice(0, 14), score: stats.score, epoch: stats.epoch, diff, date: new Date().toLocaleDateString() };
    const next = [...board, entry].sort((a, b) => b.score - a.score).slice(0, 5);
    setBoard(next); save("sh-board", next); save("sh-name", name.trim()); setSaved(true); setTab("board");
  };

  const best = board[0]?.score ?? 0;
  const acc = stats && stats.hits + stats.misses + stats.noiseHits ? stats.hits / (stats.hits + stats.misses + stats.noiseHits) : 0;
  const qualifies = stats ? stats.score > 0 && (board.length < 5 || stats.score > board[board.length - 1].score) : false;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-2 backdrop-blur-md sm:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.92, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 30 }} transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="relative flex max-h-[96vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#06060b] text-white shadow-2xl shadow-violet-500/20">

            {/* top bar */}
            <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-2.5 font-mono text-xs sm:text-sm">
              <div className="flex items-center gap-2"><Zap className="size-4 text-violet-400" /><span className="hidden sm:inline">signal_hunter</span>
                {stats && screen !== "menu" && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase text-white/70">epoch {stats.epoch}</span>}
              </div>
              {stats && screen !== "menu" ? (
                <div className="flex items-center gap-3 whitespace-nowrap sm:gap-5">
                  <span className="text-white/60">score <b className="text-violet-300">{stats.score}</b></span>
                  <span className="hidden text-white/60 sm:inline">combo <b className="text-cyan-300">x{stats.combo}</b></span>
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: stats.maxLives }).map((_, i) => (
                      <Heart key={i} className={`size-3.5 ${i < stats.lives ? "fill-rose-500 text-rose-500" : "text-white/20"}`} />
                    ))}
                  </span>
                </div>
              ) : <span className="text-white/50">best <b className="text-amber-300">{best}</b></span>}
              <div className="flex items-center gap-1">
                {screen === "play" && <button onClick={togglePause} aria-label="Pause" className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"><Pause className="size-4" /></button>}
                <button onClick={() => setMute((m) => { setMuted(!m); return !m; })} aria-label="Toggle sound" className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white">
                  {mute ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                </button>
                <button onClick={close} aria-label="Close game" className="rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white"><X className="size-4" /></button>
              </div>
            </div>

            {/* play field */}
            <div className="relative h-[70vh] max-h-[560px] min-h-[380px]">
              <canvas ref={canvas} onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); engine.current?.click(e.clientX - r.left, e.clientY - r.top); }}
                className="absolute inset-0 size-full cursor-crosshair touch-none" />

              {/* HUD extras */}
              {stats && screen === "play" && (
                <>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-white/10">
                    <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-400" style={{ width: `${(stats.timeLeft / EPOCH_SECONDS) * 100}%` }} />
                  </div>
                  <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    {stats.freeze > 0 && <span className="rounded-full bg-sky-400/20 px-2 py-1 text-sky-300 ring-1 ring-sky-400/40">❄ {Math.ceil(stats.freeze / 1000)}s</span>}
                    {stats.boost > 0 && <span className="rounded-full bg-yellow-400/20 px-2 py-1 text-yellow-300 ring-1 ring-yellow-400/40">⚡ x2 {Math.ceil(stats.boost / 1000)}s</span>}
                    {stats.shield && <span className="flex items-center gap-1 rounded-full bg-emerald-400/20 px-2 py-1 text-emerald-300 ring-1 ring-emerald-400/40"><Shield className="size-3" /> shield</span>}
                  </div>
                  <div className="pointer-events-none absolute right-3 top-3 font-mono text-2xl font-bold tabular-nums text-white/80">{Math.ceil(stats.timeLeft)}</div>
                  <AnimatePresence>
                    {fresh.length > 0 && (
                      <motion.div key={fresh[fresh.length - 1]} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}
                        onAnimationComplete={() => setTimeout(() => setFresh([]), 1800)}
                        className="pointer-events-none absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1.5 text-xs text-amber-300 ring-1 ring-amber-400/40">
                        <Award className="size-4" /> Achievement: {ACHIEVEMENTS.find((a) => a.id === fresh[fresh.length - 1])?.title}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {stats.paused && (
                    <div className="absolute inset-0 grid place-items-center bg-black/60 backdrop-blur-sm">
                      <div className="text-center">
                        <p className="font-mono text-xs uppercase tracking-widest text-white/60">paused</p>
                        <button onClick={togglePause} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black"><Play className="size-4" /> Resume</button>
                        <p className="mt-3 text-xs text-white/50">P to resume · Esc to quit</p>
                      </div>
                    </div>
                  )}
                </>
              )}

              <AnimatePresence mode="wait">
                {screen === "menu" && (
                  <motion.div key="menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 overflow-y-auto bg-[radial-gradient(circle_at_30%_20%,rgba(124,58,237,0.3),transparent_60%),radial-gradient(circle_at_80%_90%,rgba(34,211,238,0.18),transparent_60%)] p-5 sm:p-8">
                    <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
                      <div>
                        <p className="font-mono text-xs uppercase tracking-widest text-violet-300">an original mini-game</p>
                        <h3 className="mt-1 text-4xl font-black tracking-tight sm:text-5xl">Signal <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">Hunter</span></h3>
                        <p className="mt-3 text-sm text-white/70">Train a model through endless epochs. Click clean data, dodge noise, and keep at least <b className="text-white">60% accuracy</b> each epoch or lose a life.</p>
                        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-white/50">Difficulty</p>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {(Object.keys(DIFF) as Difficulty[]).map((d) => (
                            <button key={d} onClick={() => { setDiff(d); play("click"); }}
                              className={`rounded-xl border px-3 py-2 text-sm capitalize transition ${diff === d ? "border-violet-400 bg-violet-500/20 text-white" : "border-white/10 text-white/60 hover:border-white/30"}`}>
                              {d}<span className="block text-[10px] text-white/50">{DIFF[d].lives} lives · x{DIFF[d].mult}</span>
                            </button>
                          ))}
                        </div>
                        <button onClick={start} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-7 py-3.5 font-semibold shadow-lg shadow-violet-500/30 transition hover:scale-[1.02]">
                          <Play className="size-4" /> Start training
                        </button>
                        <p className="mt-2 text-center text-[11px] text-white/40">Space to start · P pause · M mute</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <div className="flex gap-1 rounded-full bg-white/5 p-1 text-xs">
                          {([["how", "How to play"], ["board", "Leaderboard"], ["badges", `Badges ${badges.length}/${ACHIEVEMENTS.length}`]] as const).map(([k, l]) => (
                            <button key={k} onClick={() => setTab(k)} className={`flex-1 rounded-full px-2 py-1.5 transition ${tab === k ? "bg-white text-black" : "text-white/60 hover:text-white"}`}>{l}</button>
                          ))}
                        </div>
                        <div className="mt-4 space-y-2 text-sm">
                          {tab === "how" && (
                            <>
                              <Row icon={<span className="size-5 rounded-full bg-gradient-to-br from-violet-300 to-violet-600 shadow-[0_0_10px_#8b5cf6]" />} t="Signal" d="+10 × combo. Don't let it fade!" />
                              <Row icon={<span className="grid size-5 place-items-center rounded-full border border-dashed border-white bg-cyan-500/60 text-[8px]" />} t="Big data (epoch 3+)" d="Splits into 3 fast signals" />
                              <Row icon={<span className="text-lg leading-none text-red-400">✸</span>} t="Noise" d="Costs a life and resets combo" />
                              {Object.values(POWERUPS).map((p) => (
                                <Row key={p.label} icon={<span className="grid size-5 rotate-45 place-items-center rounded-[4px] border-2 text-[10px]" style={{ borderColor: p.color, background: p.color + "33" }}><span className="-rotate-45">{p.glyph}</span></span>} t={p.label} d={p.desc} />
                              ))}
                              <p className="pt-1 text-xs text-white/50">Targets start moving from epoch 2. Each epoch is faster with more noise.</p>
                            </>
                          )}
                          {tab === "board" && (board.length ? (
                            <ol className="space-y-1.5">
                              {board.map((e, i) => (
                                <li key={i} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2">
                                  <span className={`w-5 font-mono font-bold ${i === 0 ? "text-amber-300" : "text-white/50"}`}>{i + 1}</span>
                                  <span className="flex-1 truncate">{e.name}</span>
                                  <span className="text-[10px] uppercase text-white/40">{e.diff} · ep {e.epoch}</span>
                                  <span className="font-mono font-semibold text-violet-300">{e.score}</span>
                                </li>
                              ))}
                            </ol>
                          ) : <p className="py-8 text-center text-white/50">No scores yet. Be the first!</p>)}
                          {tab === "badges" && (
                            <div className="grid grid-cols-2 gap-2">
                              {ACHIEVEMENTS.map((a) => {
                                const got = badges.includes(a.id);
                                return (
                                  <div key={a.id} className={`rounded-xl border p-2.5 ${got ? "border-amber-400/40 bg-amber-400/10" : "border-white/10 opacity-60"}`}>
                                    <p className="flex items-center gap-1.5 text-xs font-semibold">{got ? <Award className="size-3.5 text-amber-300" /> : <Lock className="size-3.5" />}{a.title}</p>
                                    <p className="mt-0.5 text-[11px] text-white/60">{a.desc}</p>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {screen === "epoch" && epochInfo && stats && (
                  <motion.div key="epoch" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 grid place-items-center bg-black/60 p-6 text-center backdrop-blur-sm">
                    <div>
                      <p className={`font-mono text-xs uppercase tracking-widest ${epochInfo.passed ? "text-emerald-300" : "text-rose-300"}`}>epoch {epochInfo.epoch} {epochInfo.passed ? "passed" : "failed"}</p>
                      <h3 className="mt-2 text-5xl font-black">{Math.round(epochInfo.acc * 100)}%</h3>
                      <p className="text-white/60">validation accuracy</p>
                      {epochInfo.passed ? <p className="mt-3 text-lg text-amber-300">+{epochInfo.bonus} epoch bonus</p> : <p className="mt-3 text-lg text-rose-300">Below 60%: lost a life</p>}
                      <p className="mt-1 text-sm text-white/50">Next: epoch {epochInfo.epoch + 1}, faster with more noise</p>
                      <button onClick={nextEpoch} className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-7 py-3 font-semibold">
                        <Play className="size-4" /> Next epoch
                      </button>
                    </div>
                  </motion.div>
                )}

                {screen === "over" && stats && (
                  <motion.div key="over" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="absolute inset-0 overflow-y-auto bg-black/70 p-5 backdrop-blur-sm sm:p-8">
                    <div className="mx-auto max-w-lg text-center">
                      <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">training complete</p>
                      <h3 className="mt-1 text-6xl font-black">{stats.score}</h3>
                      {stats.score > 0 && stats.score >= best && <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-sm text-amber-300"><Trophy className="size-4" /> New high score!</p>}
                      <div className="mt-5 grid grid-cols-4 gap-2 text-left">
                        {[["Epoch", stats.epoch], ["Accuracy", `${Math.round(acc * 100)}%`], ["Max combo", `x${stats.maxCombo}`], ["Power-ups", stats.powerups]].map(([l, v]) => (
                          <div key={l} className="rounded-xl bg-white/5 p-2.5"><p className="text-[10px] uppercase text-white/50">{l}</p><p className="font-mono text-lg font-bold">{v}</p></div>
                        ))}
                      </div>
                      {runList.length > 0 && (
                        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                          {ACHIEVEMENTS.filter((a) => runList.includes(a.id)).map((a) => (
                            <span key={a.id} className="flex items-center gap-1 rounded-full bg-amber-400/10 px-2.5 py-1 text-xs text-amber-300 ring-1 ring-amber-400/30"><Award className="size-3" />{a.title}</span>
                          ))}
                        </div>
                      )}
                      {qualifies && !saved && (
                        <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="mt-5 flex gap-2">
                          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Your name for the leaderboard"
                            className="flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm outline-none focus:border-violet-400" />
                          <button className="rounded-full bg-white px-5 text-sm font-semibold text-black">Save</button>
                        </form>
                      )}
                      {saved && <p className="mt-4 text-sm text-emerald-300">Saved to your leaderboard ✓</p>}
                      <div className="mt-6 flex justify-center gap-3">
                        <button onClick={start} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500 px-6 py-3 font-semibold"><RotateCcw className="size-4" /> Train again</button>
                        <button onClick={() => setScreen("menu")} className="rounded-full border border-white/15 px-6 py-3 text-sm text-white/80 hover:bg-white/5">Menu</button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Row({ icon, t, d }: { icon: React.ReactNode; t: string; d: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2">
      <span className="grid w-6 place-items-center">{icon}</span>
      <span className="font-medium">{t}</span>
      <span className="ml-auto text-right text-xs text-white/55">{d}</span>
    </div>
  );
}
