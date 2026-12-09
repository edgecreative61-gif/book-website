"use client";

import { Hero } from "@/components/home/hero";
import { ScrollStory } from "@/components/home/scroll-story";
import { useReducedMotion, useWebGL } from "@/hooks/use-media";

/** Scroll-driven book where motion and WebGL are available; a simple hero otherwise. */
export function Intro() {
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  return reduced || webgl === false ? <Hero /> : <ScrollStory />;
}
