"use client";

import { useSyncExternalStore } from "react";

function subscribeMedia(query: string) {
  return (cb: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", cb);
    return () => mql.removeEventListener("change", cb);
  };
}

export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    subscribeMedia(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

let webglSupport: boolean | undefined;
function detectWebGL() {
  if (webglSupport !== undefined) return webglSupport;
  try {
    const c = document.createElement("canvas");
    webglSupport = Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/** null during SSR and the first client render, then true or false. */
export function useWebGL() {
  return useSyncExternalStore<boolean | null>(
    () => () => {},
    detectWebGL,
    () => null,
  );
}
