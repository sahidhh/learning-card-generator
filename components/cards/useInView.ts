"use client";

import { useEffect, useRef, useState } from "react";

// Fade-in-on-scroll: once a card has intersected it stays "in" (matching the
// legacy app). Reduced-motion users get cards visible immediately.
export function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setInView(true); }),
      { threshold: 0.12 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return { ref, inView };
}
