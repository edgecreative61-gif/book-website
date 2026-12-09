"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/stores/cart";
import { BookCover } from "@/components/books/book-cover";
import { QuantityStepper } from "@/components/cart/cart-buttons";
import { CartSummary } from "@/components/cart/cart-summary";
import { buttonClass } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const { lines, isOpen, close, remove } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  useEffect(() => {
    close();
  }, [pathname, close]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      onClose={close}
      onClick={(e) => e.target === dialogRef.current && close()}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-transparent p-0 text-ivory backdrop:bg-midnight/70 backdrop:backdrop-blur-sm open:animate-[drawer-in_0.45s_var(--ease-book)]"
    >
      <div className="flex h-full flex-col border-l border-line bg-ink">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 id="cart-title" className="font-display text-2xl">
            Your basket
          </h2>
          <button type="button" onClick={close} className="grid h-10 w-10 place-items-center rounded-full text-ivory-dim hover:bg-dusk hover:text-ivory" aria-label="Close basket">
            <CloseIcon />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-display text-2xl">Nothing here yet.</p>
            <p className="mt-2 text-ivory-dim">Open the book, read its first page, and add a copy when you are ready.</p>
            <Link href="/#editions" className={buttonClass("outline", "md", "mt-6")} onClick={close}>
              Choose your copy
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((line) => (
                <li key={line.bookId} className="flex gap-4 py-5">
                  <Link href="/#editions" className="w-16 flex-none overflow-hidden rounded-sm shadow-book" onClick={close} tabIndex={-1} aria-hidden>
                    <BookCover book={{ slug: line.slug, title: line.title, cover: line.cover, authorName: line.authorName }} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href="/#editions" onClick={close} className="font-display text-lg leading-tight hover:text-gilt-bright">
                      {line.title}
                    </Link>
                    <p className="text-sm text-ivory-dim">{line.authorName}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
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
            <div className="border-t border-line px-6 py-6">
              <CartSummary lines={lines} />
              <div className="mt-5 grid gap-2">
                <Link href="/checkout" onClick={close} className={buttonClass("primary", "lg", "w-full")}>
                  Go to checkout
                </Link>
                <Link href="/cart" onClick={close} className={buttonClass("quiet", "md", "justify-center py-2")}>
                  View basket
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
