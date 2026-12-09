"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_QUANTITY_PER_TITLE } from "@/lib/pricing";
import type { CoverDesign } from "@/types/catalog";

/** A display snapshot of a book in the basket. Prices are re-read on the server at checkout. */
export interface CartLine {
  bookId: string;
  slug: string;
  title: string;
  authorName: string;
  price: number;
  stock: number;
  cover: CoverDesign;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  isOpen: boolean;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  setQuantity: (bookId: string, quantity: number) => void;
  remove: (bookId: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

const clamp = (q: number, stock: number) => Math.max(1, Math.min(q, MAX_QUANTITY_PER_TITLE, Math.max(stock, 1)));

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,
      add: (line, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.bookId === line.bookId);
          const lines = existing
            ? s.lines.map((l) => (l.bookId === line.bookId ? { ...l, ...line, quantity: clamp(l.quantity + quantity, line.stock) } : l))
            : [...s.lines, { ...line, quantity: clamp(quantity, line.stock) }];
          return { lines, isOpen: true };
        }),
      setQuantity: (bookId, quantity) =>
        set((s) => ({ lines: s.lines.map((l) => (l.bookId === bookId ? { ...l, quantity: clamp(quantity, l.stock) } : l)) })),
      remove: (bookId) => set((s) => ({ lines: s.lines.filter((l) => l.bookId !== bookId) })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "storyloom-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      skipHydration: true,
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
