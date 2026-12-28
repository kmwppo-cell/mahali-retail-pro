import { describe, expect, it } from "vitest";

import { addToCart, cartTotals, setLineQty, type CartLine } from "@/lib/cart";

const rice = { id: "p1", name: "أرز", price: 38.5, stock: 2 };

describe("cart", () => {
  it("never adds more units than the stock on hand", () => {
    let lines: CartLine[] = [];
    lines = addToCart(lines, rice);
    lines = addToCart(lines, rice);
    lines = addToCart(lines, rice);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.qty).toBe(2);
  });

  it("does not add a product that is out of stock", () => {
    expect(addToCart([], { ...rice, stock: 0 })).toEqual([]);
  });

  it("removes a line when its quantity drops to zero", () => {
    const lines = addToCart([], rice);
    expect(setLineQty(lines, "p1", 0)).toEqual([]);
  });

  it("applies a percentage discount to the subtotal", () => {
    const lines = setLineQty(addToCart([], rice), "p1", 2);
    expect(cartTotals(lines, 10)).toEqual({
      itemsCount: 2,
      subtotal: 77,
      discount: 7.7,
      total: 69.3,
    });
  });

  it("limits the discount to between 0 and 100 percent", () => {
    const lines = addToCart([], rice);
    expect(cartTotals(lines, 250).total).toBe(0);
    expect(cartTotals(lines, -5).total).toBe(38.5);
  });
});
