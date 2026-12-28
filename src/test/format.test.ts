import { describe, expect, it } from "vitest";

import { LYD, formatMoney } from "@/lib/format";

describe("formatMoney", () => {
  it("shows Libyan dinar with three decimals and the symbol after the amount by default", () => {
    expect(formatMoney(1250.5)).toBe("1,250.500 د.ل");
  });

  it("follows a configured currency", () => {
    expect(
      formatMoney(1250.5, { code: "USD", symbol: "$", decimals: 2, symbolPosition: "before" }),
    ).toBe("$ 1,250.50");
  });

  it("keeps the minus sign with the amount", () => {
    expect(formatMoney(-12, LYD)).toBe("-12.000 د.ل");
  });
});
