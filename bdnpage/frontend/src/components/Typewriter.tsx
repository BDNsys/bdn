import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

type TypewriterProps = {
  words: string[];
  className?: string;
};

export function Typewriter({ words, className = "" }: TypewriterProps) {
  const reduced = useReducedMotion();
  const [wordIndex, setWordIndex] = useState(0);
  const [visible, setVisible] = useState(reduced ? words[0].length : 0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const word = words[wordIndex % words.length];
    let delay = deleting ? 45 : 85;

    if (!deleting && visible === word.length) delay = 1600;
    if (deleting && visible === 0) delay = 260;

    const timeout = window.setTimeout(() => {
      if (!deleting && visible === word.length) {
        setDeleting(true);
        return;
      }
      if (deleting && visible === 0) {
        setDeleting(false);
        setWordIndex((index) => (index + 1) % words.length);
        return;
      }
      setVisible((value) => value + (deleting ? -1 : 1));
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [deleting, reduced, visible, wordIndex, words]);

  const word = words[wordIndex % words.length];

  return (
    <span className={`typewriter ${className}`.trim()}>
      <span className="typewriter-text">{reduced ? words[0] : word.slice(0, visible)}</span>
      <span className="typewriter-caret" aria-hidden="true" />
      <span className="sr-only">{words.join(", ")}</span>
    </span>
  );
}
