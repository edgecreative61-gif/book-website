import { amountToFreeShipping, FREE_SHIPPING_THRESHOLD, priceOrder } from "@/lib/pricing";
import { formatPrice } from "@/lib/utils";
import type { CartLine } from "@/stores/cart";

export function CartSummary({ lines }: { lines: CartLine[] }) {
  const totals = priceOrder(lines.map((l) => ({ unitPrice: l.price, quantity: l.quantity })));
  const remaining = amountToFreeShipping(totals.subtotal);
  const progress = Math.min(1, totals.subtotal / FREE_SHIPPING_THRESHOLD);

  return (
    <div>
      <div className="mb-4">
        <p className="text-sm text-ivory-dim">
          {remaining > 0 ? <>Add {formatPrice(remaining)} more for free delivery.</> : <>Your order ships free.</>}
        </p>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-dusk" role="presentation">
          <div className="h-full rounded-full bg-gilt transition-[width] duration-700 ease-book" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
      <dl className="space-y-1.5 text-sm">
        <div className="flex justify-between text-ivory-dim">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
        </div>
        <div className="flex justify-between text-ivory-dim">
          <dt>Delivery</dt>
          <dd className="tabular-nums">{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping)}</dd>
        </div>
        <div className="flex justify-between pt-2 font-display text-xl text-ivory">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
        </div>
      </dl>
    </div>
  );
}
