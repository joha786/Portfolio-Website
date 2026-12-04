"use client";
import { animate, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

// Counts up the numeric part of values like "20+" or "3.5k".
export default function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const m = value.match(/^([\d.]+)(.*)$/);
  const [n, setN] = useState(m ? "0" : value);
  useEffect(() => {
    if (!m || !inView) return;
    const target = parseFloat(m[1]);
    const decimals = (m[1].split(".")[1] || "").length;
    const c = animate(0, target, { duration: 1.6, ease: "easeOut", onUpdate: (v) => setN(v.toFixed(decimals)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  return <span ref={ref}>{n}{m ? m[2] : ""}</span>;
}
