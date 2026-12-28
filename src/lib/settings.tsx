import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import { LYD, formatMoney, type CurrencySettings } from "@/lib/format";

export const SHOP_TYPES = [
  { value: "general", label: "متجر عام" },
  { value: "clothing", label: "ملابس وأحذية" },
  { value: "grocery", label: "مواد غذائية" },
  { value: "electronics", label: "إلكترونيات" },
  { value: "home", label: "مستلزمات منزلية" },
] as const;

export type ShopType = (typeof SHOP_TYPES)[number]["value"];

export type AppSettings = {
  shopName: string;
  shopType: ShopType;
  currency: CurrencySettings;
};

export const DEFAULT_SETTINGS: AppSettings = {
  shopName: "متجر النخيل",
  shopType: "general",
  currency: LYD,
};

type SettingsContextValue = {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  money: (value: number) => string;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

/** Holds settings for the current visit only; nothing is stored. */
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);
  const resetSettings = useCallback(() => setSettings(DEFAULT_SETTINGS), []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      money: (amount: number) => formatMoney(amount, settings.currency),
    }),
    [settings, updateSettings, resetSettings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error("useSettings must be used inside SettingsProvider");
  return context;
}
