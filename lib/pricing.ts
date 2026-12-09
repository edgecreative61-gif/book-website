/** Basket pricing rules shared by the cart drawer, basket page and checkout. */
export const FREE_SHIPPING_THRESHOLD = 45;
export const STANDARD_SHIPPING = 4.95;
export const MAX_QUANTITY_PER_TITLE = 10;

export interface PricedLine {
  unitPrice: number;
  quantity: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function priceOrder(lines: PricedLine[]) {
  const subtotal = round(lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0));
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  return { subtotal, shipping, total: round(subtotal + shipping) };
}

export function amountToFreeShipping(subtotal: number) {
  return Math.max(0, round(FREE_SHIPPING_THRESHOLD - subtotal));
}
