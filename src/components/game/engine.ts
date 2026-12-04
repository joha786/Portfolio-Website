// Signal Hunter game engine (framework-free). An original game:
// click "signal" data points, avoid "noise", grab power-ups, survive epochs.

export type Kind = "signal" | "noise" | "big" | "freeze" | "boost" | "shield" | "dropout" | "life";
export type Difficulty = "easy" | "normal" | "hard";

type Orb = { id: number; kind: Kind; x: number; y: number; vx: number; vy: number; r: number; born: number; life: number; hue: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number };
type Pop = { x: number; y: number; text: string; born: number; color: string; size: number };
type Ring = { x: number; y: number; born: number; color: string; max: number };

export const POWERUPS: Record<Exclude<Kind, "signal" | "noise" | "big">, { label: string; desc: string; color: string; glyph: string }> = {
  freeze: { label: "LR Decay", desc: "Slows time for 5s", color: "#38bdf8", glyph: "❄" },
  boost: { label: "GPU Boost", desc: "Double points for 6s", color: "#facc15", glyph: "⚡" },
  shield: { label: "Regularizer", desc: "Blocks the next noise hit", color: "#34d399", glyph: "🛡" },
  dropout: { label: "Dropout", desc: "Clears all noise, collects all signal", color: "#f472b6", glyph: "✦" },
  life: { label: "Checkpoint", desc: "+1 life", color: "#fb7185", glyph: "♥" },
};

export const DIFF: Record<Difficulty, { speed: number; noise: number; lives: number; mult: number }> = {
  easy: { speed: 0.8, noise: 0.7, lives: 5, mult: 0.75 },
  normal: { speed: 1, noise: 1, lives: 3, mult: 1 },
  hard: { speed: 1.3, noise: 1.35, lives: 2, mult: 1.6 },
};

export const EPOCH_SECONDS = 20;

export type Stats = {
  score: number; lives: number; maxLives: number; combo: number; maxCombo: number; epoch: number; timeLeft: number;
  hits: number; misses: number; noiseHits: number; powerups: number; epochHits: number; epochMisses: number;
  freeze: number; boost: number; shield: boolean; paused: boolean;
};

export type Events = {
  onStats: (s: Stats) => void;
  onEpochEnd: (info: { epoch: number; acc: number; passed: boolean; bonus: number }) => void;
  onGameOver: (s: Stats) => void;
  onSound: (name: "hit" | "noise" | "power" | "miss" | "level" | "over" | "split") => void;
};

export class Engine {
  private ctx: CanvasRenderingContext2D;
  private w = 0; private h = 0;
  private orbs: Orb[] = []; private sparks: Spark[] = []; private pops: Pop[] = []; private rings: Ring[] = [];
  private raf = 0; private last = 0; private clock = 0; private nextSpawn = 0; private idSeq = 0; private shake = 0;
  private running = false;
  stats!: Stats;
  diff: Difficulty = "normal";

  constructor(private canvas: HTMLCanvasElement, private ev: Events) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = this.canvas.clientWidth; this.h = this.canvas.clientHeight;
    this.canvas.width = this.w * dpr; this.canvas.height = this.h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start(diff: Difficulty) {
    this.diff = diff;
    const d = DIFF[diff];
    this.stats = { score: 0, lives: d.lives, maxLives: d.lives + 2, combo: 1, maxCombo: 1, epoch: 1, timeLeft: EPOCH_SECONDS,
      hits: 0, misses: 0, noiseHits: 0, powerups: 0, epochHits: 0, epochMisses: 0, freeze: 0, boost: 0, shield: false, paused: false };
    this.beginEpoch();
  }

  beginEpoch() {
    this.orbs = []; this.rings = []; this.pops = []; this.sparks = []; this.clock = 0; this.nextSpawn = 300;
    this.stats.timeLeft = EPOCH_SECONDS; this.stats.epochHits = 0; this.stats.epochMisses = 0; this.stats.paused = false;
    this.running = true; this.last = performance.now();
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this.tick);
  }

  pause(p: boolean) {
    if (!this.running) return;
    this.stats.paused = p;
    if (!p) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
    else cancelAnimationFrame(this.raf);
    this.ev.onStats({ ...this.stats });
  }

  stop() { this.running = false; cancelAnimationFrame(this.raf); }

  private level() {
    const e = this.stats.epoch, d = DIFF[this.diff];
    return {
      spawnEvery: Math.max(230, (720 - e * 70) / d.speed),
      life: Math.max(700, (1900 - e * 140) / d.speed),
      noise: Math.min(0.5, (0.16 + e * 0.04) * d.noise),
      moving: e >= 2 ? Math.min(0.7, (e - 1) * 0.15) : 0,
      big: e >= 3 ? 0.12 : 0,
      power: 0.07,
      size: Math.max(0.55, 1 - e * 0.06),
    };
  }

  private spawn(now: number) {
    const L = this.level();
    const base = (Math.min(this.w, this.h) / 15) * L.size;
    let kind: Kind = "signal";
    const r = Math.random();
    if (r < L.power) {
      const opts: Kind[] = ["freeze", "boost", "shield", "dropout"];
      if (this.stats.lives < this.stats.maxLives) opts.push("life");
      kind = opts[Math.floor(Math.random() * opts.length)];
    } else if (r < L.power + L.noise) kind = "noise";
    else if (r < L.power + L.noise + L.big) kind = "big";
    const rad = kind === "big" ? base * 1.5 : kind === "signal" || kind === "noise" ? base * (0.8 + Math.random() * 0.4) : base * 0.85;
    const moving = Math.random() < L.moving;
    const sp = moving ? (0.6 + Math.random()) * (this.stats.epoch * 0.25) * DIFF[this.diff].speed : 0;
    const ang = Math.random() * Math.PI * 2;
    this.orbs.push({
      id: this.idSeq++, kind, r: rad,
      x: rad + Math.random() * (this.w - 2 * rad), y: rad + Math.random() * (this.h - 2 * rad),
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      born: now, life: kind === "noise" ? L.life * 1.3 : kind.length > 6 || ["boost", "shield", "life"].includes(kind) ? L.life * 1.2 : L.life,
      hue: Math.random() < 0.5 ? 262 : 190,
    });
  }

  private burst(x: number, y: number, color: string, n = 18, size = 2.5) {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5;
      this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color, size });
    }
    this.rings.push({ x, y, born: this.clock, color, max: 60 });
  }

  private pop(x: number, y: number, text: string, color: string, size = 16) {
    this.pops.push({ x, y, text, color, born: this.clock, size });
  }

  private collect(o: Orb, auto = false) {
    const s = this.stats;
    if (o.kind === "noise") {
      if (auto) { this.burst(o.x, o.y, "#ef4444", 10); return; }
      if (s.shield) { s.shield = false; this.pop(o.x, o.y, "blocked!", "#34d399"); this.burst(o.x, o.y, "#34d399"); this.ev.onSound("power"); return; }
      s.lives--; s.combo = 1; s.noiseHits++; s.epochMisses++; this.shake = 12;
      s.score = Math.max(0, s.score - 25);
      this.pop(o.x, o.y, "-1 ♥  noise!", "#ef4444", 18); this.burst(o.x, o.y, "#ef4444", 26);
      this.ev.onSound("noise");
      return;
    }
    if (o.kind in POWERUPS) {
      const p = POWERUPS[o.kind as keyof typeof POWERUPS];
      s.powerups++;
      if (o.kind === "freeze") s.freeze = 5000;
      if (o.kind === "boost") s.boost = 6000;
      if (o.kind === "shield") s.shield = true;
      if (o.kind === "life") s.lives = Math.min(s.lives + 1, s.maxLives);
      this.pop(o.x, o.y, p.label + "!", p.color, 18); this.burst(o.x, o.y, p.color, 30, 3);
      this.ev.onSound("power");
      if (o.kind === "dropout") {
        const rest = this.orbs.filter((x) => x.id !== o.id && (x.kind === "signal" || x.kind === "noise" || x.kind === "big"));
        this.orbs = this.orbs.filter((x) => !rest.includes(x));
        rest.forEach((x) => this.collect(x, true));
        this.shake = 6;
      }
      return;
    }
    if (o.kind === "big") {
      // splits into 3 quick signals
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        this.orbs.push({ id: this.idSeq++, kind: "signal", r: o.r * 0.5, x: o.x, y: o.y, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, born: this.clock, life: 1400, hue: o.hue });
      }
      this.burst(o.x, o.y, `hsl(${o.hue} 90% 65%)`, 20);
      this.ev.onSound("split");
    }
    const mult = (s.boost > 0 ? 2 : 1) * DIFF[this.diff].mult;
    const gain = Math.round(10 * s.combo * mult);
    s.score += gain; s.hits++; s.epochHits++;
    s.combo = Math.min(s.combo + 1, 10); s.maxCombo = Math.max(s.maxCombo, s.combo);
    if (!auto) { this.pop(o.x, o.y, `+${gain}`, s.boost > 0 ? "#facc15" : "#c4b5fd", 14 + Math.min(s.combo, 10)); this.burst(o.x, o.y, `hsl(${o.hue} 90% 65%)`); this.ev.onSound("hit"); }
  }

  click(px: number, py: number) {
    if (!this.running || this.stats.paused) return;
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const o = this.orbs[i];
      if (Math.hypot(o.x - px, o.y - py) <= o.r + 8) {
        this.orbs.splice(i, 1);
        this.collect(o);
        this.afterHit();
        return;
      }
    }
    // clicked empty space: small penalty to combo only
    if (this.stats.combo > 1) { this.stats.combo = Math.max(1, this.stats.combo - 1); }
    this.rings.push({ x: px, y: py, born: this.clock, color: "rgba(148,163,184,0.6)", max: 20 });
  }

  private afterHit() {
    if (this.stats.lives <= 0) this.gameOver();
  }

  private gameOver() {
    this.running = false; cancelAnimationFrame(this.raf);
    this.ev.onSound("over");
    this.ev.onGameOver({ ...this.stats });
  }

  private endEpoch() {
    const s = this.stats;
    const total = s.epochHits + s.epochMisses;
    const acc = total ? s.epochHits / total : 0;
    const passed = acc >= 0.6 && s.epochHits > 0;
    let bonus = 0;
    if (passed) { bonus = Math.round((100 + acc * 200) * s.epoch * DIFF[this.diff].mult); s.score += bonus; }
    else { s.lives--; }
    this.running = false; cancelAnimationFrame(this.raf);
    this.ev.onSound(passed ? "level" : "noise");
    if (s.lives <= 0) { this.gameOver(); return; }
    this.ev.onEpochEnd({ epoch: s.epoch, acc, passed, bonus });
    s.epoch++;
  }

  private tick = (now: number) => {
    if (!this.running) return;
    const s = this.stats;
    let dt = Math.min(now - this.last, 100); this.last = now;
    const slow = s.freeze > 0 ? 0.4 : 1;
    s.freeze = Math.max(0, s.freeze - dt); s.boost = Math.max(0, s.boost - dt);
    dt *= slow;
    this.clock += dt;
    s.timeLeft = Math.max(0, EPOCH_SECONDS - this.clock / 1000);

    if (this.clock > this.nextSpawn) { this.spawn(this.clock); this.nextSpawn = this.clock + this.level().spawnEvery * (0.7 + Math.random() * 0.6); }

    // update orbs
    this.orbs = this.orbs.filter((o) => {
      o.x += o.vx * slow * (dt / 16); o.y += o.vy * slow * (dt / 16);
      if (o.x < o.r || o.x > this.w - o.r) o.vx *= -1;
      if (o.y < o.r || o.y > this.h - o.r) o.vy *= -1;
      if (this.clock - o.born > o.life) {
        if (o.kind === "signal" || o.kind === "big") {
          s.misses++; s.epochMisses++; s.combo = 1;
          this.pop(o.x, o.y, "missed", "#94a3b8", 13);
          this.ev.onSound("miss");
        }
        return false;
      }
      return true;
    });

    this.draw();
    this.ev.onStats({ ...s });
    if (s.timeLeft <= 0) { this.endEpoch(); return; }
    this.raf = requestAnimationFrame(this.tick);
  };

  private draw() {
    const { ctx, w, h } = this;
    const s = this.stats;
    ctx.save();
    ctx.clearRect(0, 0, w, h);
    if (this.shake > 0) { ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake); this.shake *= 0.85; if (this.shake < 0.5) this.shake = 0; }

    // background grid + freeze tint
    ctx.strokeStyle = s.freeze > 0 ? "rgba(56,189,248,0.12)" : "rgba(148,163,184,0.07)"; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    if (s.boost > 0) { ctx.fillStyle = "rgba(250,204,21,0.04)"; ctx.fillRect(0, 0, w, h); }

    // rings
    this.rings = this.rings.filter((r) => {
      const a = (this.clock - r.born) / 400;
      if (a >= 1) return false;
      ctx.globalAlpha = 1 - a; ctx.strokeStyle = r.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r.x, r.y, Math.max(0, 10 + a * r.max), 0, Math.PI * 2); ctx.stroke();
      return true;
    });
    ctx.globalAlpha = 1;

    for (const o of this.orbs) {
      const age = (this.clock - o.born) / o.life;
      const scale = age < 0.12 ? age / 0.12 : age > 0.85 ? (1 - age) / 0.15 : 1;
      const r = Math.max(0.1, o.r * scale);
      if (o.kind === "noise") {
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(this.clock / 300);
        ctx.fillStyle = "rgba(239,68,68,0.2)"; ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2;
        ctx.shadowColor = "#ef4444"; ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const rr = i % 2 ? r * 0.5 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = "#fecaca"; ctx.font = `bold ${r * 0.7}px ui-monospace, monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("!", o.x, o.y + 1);
      } else if (o.kind in POWERUPS) {
        const p = POWERUPS[o.kind as keyof typeof POWERUPS];
        const pulse = 1 + Math.sin(this.clock / 120) * 0.08;
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(Math.PI / 4);
        ctx.shadowColor = p.color; ctx.shadowBlur = 22;
        ctx.fillStyle = p.color + "33"; ctx.strokeStyle = p.color; ctx.lineWidth = 2.5;
        const side = r * 1.45 * pulse;
        ctx.beginPath(); ctx.roundRect(-side / 2, -side / 2, side, side, 6); ctx.fill(); ctx.stroke();
        ctx.restore();
        ctx.font = `${r * 0.95}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
        ctx.fillText(p.glyph, o.x, o.y + 1);
      } else {
        const g = ctx.createRadialGradient(o.x - r / 3, o.y - r / 3, r / 6, o.x, o.y, r);
        g.addColorStop(0, `hsl(${o.hue} 95% 88%)`); g.addColorStop(1, `hsl(${o.hue} 85% 55%)`);
        ctx.shadowColor = `hsl(${o.hue} 90% 60%)`; ctx.shadowBlur = 22;
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        if (o.kind === "big") {
          ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(o.x, o.y, r * 0.6, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      // life ring
      ctx.shadowBlur = 0;
      ctx.strokeStyle = o.kind === "noise" ? "rgba(239,68,68,0.5)" : "rgba(255,255,255,0.65)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(o.x, o.y, r + 6, -Math.PI / 2, -Math.PI / 2 + (1 - age) * Math.PI * 2); ctx.stroke();
    }

    this.sparks = this.sparks.filter((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.98; p.life -= 0.022;
      ctx.globalAlpha = Math.max(p.life, 0); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.1, p.size * p.life + 0.5), 0, Math.PI * 2); ctx.fill();
      return p.life > 0;
    });
    this.pops = this.pops.filter((p) => {
      const a = (this.clock - p.born) / 900;
      ctx.globalAlpha = Math.max(0, 1 - a); ctx.fillStyle = p.color; ctx.font = `bold ${p.size}px ui-monospace, monospace`; ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y - a * 36);
      return a < 1;
    });
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}
