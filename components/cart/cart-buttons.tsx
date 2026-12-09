"use client";

import { useState } from "react";
import { useCart, type CartLine } from "@/stores/cart";
import { useHydrated } from "@/stores/hydrate";
import { buttonClass } from "@/components/ui/button";
import { BagIcon, MinusIcon, PlusIcon } from "@/components/ui/icons";
import { book, type Edition } from "@/lib/book";

export function editionToLine(edition: Edition): Omit<CartLine, "quantity"> {
  return {
    bookId: edition.id,
    slug: book.slug,
    title: `${book.title} (${edition.label.toLowerCase()})`,
    authorName: book.authorName,
    price: edition.price,
    stock: edition.stock,
    cover: book.cover,
  };
}

export function AddToCartButton({
  edition,
  size = "md",
  className,
  label = "Add to basket",
  variant = "primary",
}: {
  edition: Edition;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
  variant?: "primary" | "outline" | "ink";
}) {
  const add = useCart((s) => s.add);
  const inCart = useCart((s) => s.lines.find((l) => l.bookId === edition.id)?.quantity ?? 0);
  const hydrated = useHydrated();
  const atLimit = hydrated && inCart >= Math.min(edition.stock, 10);

  return (
    <button
      type="button"
      disabled={edition.stock <= 0 || atLimit}
      onClick={() => add(editionToLine(edition))}
      className={buttonClass(variant, size, className)}
    >
      <BagIcon size={18} />
      {edition.stock <= 0 ? "Sold out" : atLimit ? "All copies in basket" : label}
    </button>
  );
}

export function QuantityStepper({ line }: { line: CartLine }) {
  const setQuantity = useCart((s) => s.setQuantity);
  const max = Math.min(line.stock, 10);
  const [announce, setAnnounce] = useState("");
  const change = (q: number) => {
    setQuantity(line.bookId, q);
    const n = Math.max(1, Math.min(q, max));
    setAnnounce(`${n} ${n === 1 ? "copy" : "copies"} in your basket`);
  };
  return (
    <div className="inline-flex items-center rounded-full border border-line-strong">
      <button
        type="button"
        onClick={() => change(line.quantity - 1)}
        disabled={line.quantity <= 1}
        className="grid h-8 w-8 place-items-center text-ivory-dim hover:text-ivory disabled:opacity-30"
        aria-label="One fewer copy"
      >
        <MinusIcon size={14} />
      </button>
      <span className="w-6 text-center text-sm tabular-nums">{line.quantity}</span>
      <button
        type="button"
        onClick={() => change(line.quantity + 1)}
        disabled={line.quantity >= max}
        className="grid h-8 w-8 place-items-center text-ivory-dim hover:text-ivory disabled:opacity-30"
        aria-label="One more copy"
      >
        <PlusIcon size={14} />
      </button>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
