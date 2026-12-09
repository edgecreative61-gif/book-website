"use client";

import Link from "next/link";
import { useCart } from "@/stores/cart";
import { useHydrated } from "@/stores/hydrate";
import { BookCover } from "@/components/books/book-cover";
import { QuantityStepper } from "@/components/cart/cart-buttons";
import { CartSummary } from "@/components/cart/cart-summary";
import { buttonClass } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const lines = useCart((s) => s.lines);
  const remove = useCart((s) => s.remove);
  const hydrated = useHydrated();

  return (
    <div className="container-page pb-16 pt-32">
      <h1 className="text-display">Your basket</h1>
      {!hydrated ? null : lines.length === 0 ? (
        <div className="mt-12 max-w-md">
          <p className="font-display text-2xl">Nothing here yet.</p>
          <p className="mt-2 text-ivory-dim">Choose a hardcover or paperback and it will wait for you here.</p>
          <Link href="/#editions" className={buttonClass("primary", "lg", "mt-6")}>
            Choose your copy
          </Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((line) => (
              <li key={line.bookId} className="flex gap-5 py-6">
                <div className="w-20 flex-none overflow-hidden rounded-[3px] shadow-book">
                  <BookCover book={{ slug: line.slug, title: line.title, cover: line.cover, authorName: line.authorName }} />
                </div>
                <div className="flex flex-1 flex-col">
                  <p className="font-display text-xl">{line.title}</p>
                  <p className="text-sm text-ivory-dim">{line.authorName}</p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <QuantityStepper line={line} />
                    <span className="tabular-nums">{formatPrice(line.price * line.quantity)}</span>
                  </div>
                  <button type="button" onClick={() => remove(line.bookId)} className="mt-2 self-start text-xs text-ivory-faint underline-offset-4 hover:text-ivory hover:underline">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <aside className="self-start rounded-3xl border border-line bg-ink/60 p-7">
            <CartSummary lines={lines} />
            <Link href="/checkout" className={buttonClass("primary", "lg", "mt-6 w-full")}>
              Continue to checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
