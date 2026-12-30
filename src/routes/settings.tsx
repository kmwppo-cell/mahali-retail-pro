import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { pageHead } from "@/lib/seo";
import { SHOP_TYPES, useSettings, type ShopType } from "@/lib/settings";

export const Route = createFileRoute("/settings")({
  head: () => pageHead("الإعدادات", "إعدادات المتجر والعملة وطريقة عرض المبالغ."),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, updateSettings, resetSettings, money } = useSettings();
  const { currency } = settings;

  return (
    <div className="page-container max-w-3xl space-y-6">
      <PageHeader title="الإعدادات" description="بيانات المتجر والعملة المستخدمة في كل الشاشات." />

      <div className="flex items-start gap-3 rounded-xl border border-info/30 bg-info/8 p-4 text-sm">
        <Info className="mt-0.5 size-5 shrink-0 text-info" aria-hidden="true" />
        <p>
          التغييرات هنا تُطبَّق فوراً على كل الشاشات خلال هذه الزيارة فقط، وتعود إلى القيم
          الافتراضية عند إعادة تحميل الصفحة. الحفظ الدائم سيُضاف عند ربط قاعدة البيانات.
        </p>
      </div>

      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-card md:p-6">
        <h2 className="font-semibold">بيانات المتجر</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="shop-name">اسم المتجر</Label>
            <Input
              id="shop-name"
              value={settings.shopName}
              maxLength={60}
              onChange={(event) => updateSettings({ shopName: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shop-type">نوع النشاط</Label>
            <Select
              value={settings.shopType}
              onValueChange={(value) => updateSettings({ shopType: value as ShopType })}
            >
              <SelectTrigger id="shop-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SHOP_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-card md:p-6">
        <h2 className="font-semibold">العملة</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="currency-code">رمز العملة الدولي</Label>
            <Input
              id="currency-code"
              dir="ltr"
              className="text-end"
              value={currency.code}
              maxLength={3}
              onChange={(event) =>
                updateSettings({
                  currency: { ...currency, code: event.target.value.toUpperCase() },
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency-symbol">الرمز المعروض</Label>
            <Input
              id="currency-symbol"
              value={currency.symbol}
              maxLength={6}
              onChange={(event) =>
                updateSettings({ currency: { ...currency, symbol: event.target.value } })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency-decimals">عدد الخانات العشرية</Label>
            <Select
              value={String(currency.decimals)}
              onValueChange={(value) =>
                updateSettings({ currency: { ...currency, decimals: Number(value) } })
              }
            >
              <SelectTrigger id="currency-decimals">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">بدون كسور</SelectItem>
                <SelectItem value="2">خانتان (0.00)</SelectItem>
                <SelectItem value="3">ثلاث خانات (0.000)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency-position">موضع الرمز</Label>
            <Select
              value={currency.symbolPosition}
              onValueChange={(value) =>
                updateSettings({
                  currency: {
                    ...currency,
                    symbolPosition: value === "before" ? "before" : "after",
                  },
                })
              }
            >
              <SelectTrigger id="currency-position">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="after">بعد المبلغ</SelectItem>
                <SelectItem value="before">قبل المبلغ</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="rounded-lg bg-muted p-3 text-sm">
          معاينة: <output className="font-semibold tabular-nums">{money(1250.5)}</output>
        </p>
        <Button
          variant="outline"
          onClick={() => {
            resetSettings();
            toast.success("أُعيدت الإعدادات الافتراضية (الدينار الليبي)");
          }}
        >
          استعادة الإعدادات الافتراضية
        </Button>
      </section>
    </div>
  );
}
