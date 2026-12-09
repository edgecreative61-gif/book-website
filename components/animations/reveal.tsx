"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

interface RevealGroupProps {
  children: ReactNode;
  className?: string;
  /** Elements inside the group that arrive one after another. */
  itemSelector: string;
  from?: "below" | "right";
}

/**
 * Staggers a group of items into place the first time it scrolls into view.
 * Used sparingly: only where the arrival itself says something (books sliding onto a shelf).
 */
export function RevealGroup({ children, className, itemSelector, from = "below" }: RevealGroupProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(itemSelector, {
          opacity: 0,
          x: from === "right" ? 80 : 0,
          y: from === "below" ? 40 : 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.06,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: ref.current, start: "top 80%", once: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
