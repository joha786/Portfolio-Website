"use client";
import { useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const chars = "!<>-_\\/[]{}=+*^?#01";

// Text that decodes from random characters when scrolled into view.
export default function Scramble({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const total = text.length * 2 + 10;
    const id = setInterval(() => {
      frame++;
      setOut(text.split("").map((c, i) => (c === " " || i < (frame - 10) / 2 ? c : chars[Math.floor(Math.random() * chars.length)])).join(""));
      if (frame >= total) { clearInterval(id); setOut(text); }
    }, 30);
    return () => clearInterval(id);
  }, [inView, text]);
  return <span ref={ref} className={className}>{out}</span>;
}
