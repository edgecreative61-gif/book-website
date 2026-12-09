"use client";

import Link from "next/link";
import { useCart } from "@/stores/cart";
import { useHydrated } from "@/stores/hydrate";
import { CartSummary } from "@/components/cart/cart-summary";
import { buttonClass } from "@/components/ui/button";

const fields = [
  { name: "fullName", label: "Full name", autoComplete: "name", span: 2 },
  { name: "email", label: "Email", autoComplete: "email", type: "email", span: 2 },
  { name: "line1", label: "Street address", autoComplete: "address-line1", span: 2 },
  { name: "city", label: "City", autoComplete: "address-level2", span: 1 },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code", span: 1 },
  { name: "country", label: "Country", autoComplete: "country-name", span: 2 },
];

export default function CheckoutPage() {
  const lines = useCart((s) => s.lines);
  const hydrated = useHydrated();

  if (!hydrated) return <div className="container-page pb-16 pt-32" />;

  if (lines.length === 0) {
    return (
      <div className="container-page max-w-xl pb-16 pt-32">
        <h1 className="text-display">Checkout</h1>
        <p className="mt-4 text-ivory-dim">Your basket is empty, so there is nothing to check out yet.</p>
        <Link href="/#editions" className={buttonClass("primary", "lg", "mt-6")}>
          Choose your copy
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page pb-16 pt-32">
      <h1 className="text-display">Checkout</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-5 sm:grid-cols-2" aria-describedby="payments-note">
          <h2 className="font-display text-2xl sm:col-span-2">Where should it go?</h2>
          {fields.map((f) => (
            <div key={f.name} className={f.span === 2 ? "sm:col-span-2" : undefined}>
              <label htmlFor={f.name} className="mb-1.5 block text-sm text-ivory-dim">
                {f.label}
              </label>
              <input id={f.name} name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} required className="field" />
            </div>
          ))}
          <div id="payments-note" className="rounded-2xl border border-gilt/40 bg-gilt/10 p-5 sm:col-span-2">
            <p className="font-display text-lg text-gilt-bright">Payments are not switched on yet.</p>
            <p className="mt-1 text-sm text-ivory-dim">
              This form collects delivery details only. Orders open once a payment provider is connected to the shop.
            </p>
          </div>
          <button type="submit" disabled className={buttonClass("primary", "lg", "sm:col-span-2")}>
            Place order
          </button>
        </form>
        <aside className="self-start rounded-3xl border border-line bg-ink/60 p-7">
          <h2 className="mb-5 font-display text-2xl">Your order</h2>
          <ul className="mb-6 space-y-2 text-sm text-ivory-dim">
            {lines.map((l) => (
              <li key={l.bookId} className="flex justify-between gap-4">
                <span>
                  {l.quantity} × {l.title}
                </span>
              </li>
            ))}
          </ul>
          <CartSummary lines={lines} />
        </aside>
      </div>
    </div>
  );
}
