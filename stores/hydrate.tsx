"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/stores/cart";

/** Rehydrates the persisted basket after mount so server and client HTML match. */
export function StoreHydrator() {
  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);
  return null;
}

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const done = () => setHydrated(true);
    if (useCart.persist.hasHydrated()) done();
    return useCart.persist.onFinishHydration(done);
  }, []);
  return hydrated;
}
