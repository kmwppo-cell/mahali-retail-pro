export type CartLine = {
  productId: string;
  name: string;
  price: number;
  qty: number;
  stock: number;
};

export type CartProduct = { id: string; name: string; price: number; stock: number };

const round3 = (value: number) => Math.round(value * 1000) / 1000;

/** Adds one unit of a product; never exceeds the stock on hand. */
export function addToCart(lines: CartLine[], product: CartProduct): CartLine[] {
  if (product.stock <= 0) return lines;
  const existing = lines.find((line) => line.productId === product.id);
  if (!existing) {
    return [
      ...lines,
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        qty: 1,
        stock: product.stock,
      },
    ];
  }
  if (existing.qty >= existing.stock) return lines;
  return lines.map((line) =>
    line.productId === product.id ? { ...line, qty: line.qty + 1 } : line,
  );
}

/** Sets a line's quantity, capped at stock; zero or less removes the line. */
export function setLineQty(lines: CartLine[], productId: string, qty: number): CartLine[] {
  if (qty <= 0) return lines.filter((line) => line.productId !== productId);
  return lines.map((line) =>
    line.productId === productId ? { ...line, qty: Math.min(Math.floor(qty), line.stock) } : line,
  );
}

export function clampDiscount(percent: number): number {
  if (!Number.isFinite(percent)) return 0;
  return Math.min(100, Math.max(0, percent));
}

export function cartTotals(lines: CartLine[], discountPercent: number) {
  const subtotal = round3(lines.reduce((sum, line) => sum + line.price * line.qty, 0));
  const discount = round3((subtotal * clampDiscount(discountPercent)) / 100);
  return {
    itemsCount: lines.reduce((sum, line) => sum + line.qty, 0),
    subtotal,
    discount,
    total: round3(subtotal - discount),
  };
}
