"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { profile } from "@/data/profile";

// Short intro shown once per browser session.
export default function Intro() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let seen = true;
    try { seen = sessionStorage.getItem("intro") === "1"; sessionStorage.setItem("intro", "1"); } catch {}
    if (seen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShow(true);
    const t = setTimeout(() => setShow(false), 1500);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-bg"
          exit={{ clipPath: "inset(0 0 100% 0)" }} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}>
          <div className="text-center">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200 }}
              className="mx-auto grid size-20 place-items-center rounded-3xl bg-gradient-to-br from-accent to-accent-2 text-3xl font-bold text-white shadow-2xl shadow-accent/40">
              {profile.initials}
            </motion.div>
            <div className="mx-auto mt-6 h-1 w-40 overflow-hidden rounded-full bg-border">
              <motion.div className="h-full bg-gradient-to-r from-accent to-accent-2" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.2, ease: "easeInOut" }} />
            </div>
            <p className="mt-3 font-mono text-xs text-muted">loading portfolio...</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
