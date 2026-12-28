export type CurrencySettings = {
  code: string;
  symbol: string;
  decimals: number;
  symbolPosition: "after" | "before";
};

/** Default currency: Libyan dinar, which is divided into 1000 dirhams. */
export const LYD: CurrencySettings = {
  code: "LYD",
  symbol: "د.ل",
  decimals: 3,
  symbolPosition: "after",
};

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatMoney(value: number, currency: CurrencySettings = LYD): string {
  const amount = formatNumber(Math.abs(value), currency.decimals);
  const sign = value < 0 ? "-" : "";
  return currency.symbolPosition === "after"
    ? `${sign}${amount} ${currency.symbol}`
    : `${currency.symbol} ${sign}${amount}`;
}

const dateFormatter = new Intl.DateTimeFormat("ar-LY-u-nu-latn-ca-gregory", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Formats an ISO date (YYYY-MM-DD) for Arabic readers. */
export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? iso : dateFormatter.format(date);
}

/** Makes Arabic text comparable in searches: drops diacritics and unifies letter variants. */
export function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}
