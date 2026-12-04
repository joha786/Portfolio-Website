"use client";
import { useEffect, useState } from "react";

export default function Typewriter({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[i % words.length];
    const done = !deleting && text === word;
    const empty = deleting && text === "";
    const t = setTimeout(() => {
      if (done) return setDeleting(true);
      if (empty) { setDeleting(false); setI((n) => n + 1); return; }
      setText(word.slice(0, text.length + (deleting ? -1 : 1)));
    }, done ? 1800 : deleting ? 40 : 80);
    return () => clearTimeout(t);
  }, [text, deleting, i, words]);

  return (
    <span className="font-mono">
      {text}
      <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-accent" />
    </span>
  );
}
