"use client";

import { useEffect, useRef } from "react";

export function ScrollIndicator() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame: number | null = null;

    const update = () => {
      frame = null;

      const scrollY = window.scrollY;
      const fadeDistance = window.innerHeight * 0.3;
      el.style.opacity = String(Math.max(0, 1 - scrollY / fadeDistance));
    };

    const handleScroll = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame !== null) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute bottom-8 left-1/2 transform -translate-x-1/2 transition-opacity duration-300 motion-reduce:transition-none"
    >
      <div className="flex flex-col items-center gap-2.5">
        <span className="pl-[0.35em] text-[10px] font-medium tracking-[0.35em] text-zinc-400 uppercase">
          Scroll
        </span>
        <span
          aria-hidden="true"
          className="h-6 w-px bg-gradient-to-b from-zinc-300/40 to-transparent"
        />
        <svg
          className="animate-scroll-cue h-4 w-4 text-zinc-300 motion-reduce:animate-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="m6 9 6 6 6-6"
          />
        </svg>
      </div>
    </div>
  );
}
