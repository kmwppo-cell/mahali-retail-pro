import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  catalogErrorMessage,
  catalogRepository,
  type CategoryInput,
  type ProductInput,
  type StoredCategory,
  type StoredProduct,
} from "@/data/catalog";
import { CATALOG_QUERY_KEY } from "@/lib/catalog-query";

type ProductDialogProps = {
  open: boolean;
  product: StoredProduct | null;
  categories: StoredCategory[];
  onOpenChange: (open: boolean) => void;
};

type ProductFormState = {
  name: string;
  sku: string;
  barcode: string;
  categoryId: string;
  unit: string;
  cost: string;
  price: string;
  stock: string;
  minStock: string;
};

function productFormState(
  product: StoredProduct | null,
  categories: StoredCategory[],
): ProductFormState {
  return {
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    barcode: product?.barcode ?? "",
    categoryId: product?.categoryId ?? categories[0]?.id ?? "",
    unit: product?.unit ?? "قطعة",
    cost: product ? String(product.cost) : "0",
    price: product ? String(product.price) : "",
    stock: product ? String(product.stock) : "0",
    minStock: product ? String(product.minStock) : "0",
  };
}

function numberValue(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function ProductForm({ product, categories, onOpenChange }: Omit<ProductDialogProps, "open">) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<ProductFormState>(() => productFormState(product, categories));
  const [formError, setFormError] = useState<string | null>(null);
  const saveProduct = useMutation({
    mutationFn: (input: ProductInput) =>
      product
        ? catalogRepository.updateProduct(product.id, input)
        : catalogRepository.createProduct(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY });
    },
  });

  const setField = (field: keyof ProductFormState, value: string) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    try {
      await saveProduct.mutateAsync({
        name: form.name,
        sku: form.sku,
        barcode: form.barcode,
        categoryId: form.categoryId,
        unit: form.unit,
        cost: numberValue(form.cost),
        price: numberValue(form.price),
        stock: numberValue(form.stock),
        minStock: numberValue(form.minStock),
      });
      toast.success(product ? "تم تعديل المنتج وحفظه محلياً" : "تمت إضافة المنتج وحفظه محلياً");
      onOpenChange(false);
    } catch (error) {
      const message = catalogErrorMessage(error);
      setFormError(message);
      toast.error("لم يتم حفظ المنتج", { description: message });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="product-name">اسم المنتج</Label>
          <Input
            id="product-name"
            value={form.name}
            onChange={(event) => setField("name", event.target.value)}
            placeholder="مثال: قميص قطني رجالي"
            autoFocus
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-sku">رمز المنتج (SKU)</Label>
          <Input
            id="product-sku"
            dir="ltr"
            value={form.sku}
            onChange={(event) => setField("sku", event.target.value)}
            placeholder="MN-1001"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-barcode">الباركود</Label>
          <Input
            id="product-barcode"
            dir="ltr"
            inputMode="numeric"
            value={form.barcode}
            onChange={(event) => setField("barcode", event.target.value)}
            placeholder="اختياري"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-category">التصنيف</Label>
          <Select value={form.categoryId} onValueChange={(value) => setField("categoryId", value)}>
            <SelectTrigger id="product-category" aria-label="التصنيف">
              <SelectValue placeholder="اختر التصنيف" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-unit">وحدة القياس</Label>
          <Input
            id="product-unit"
            value={form.unit}
            onChange={(event) => setField("unit", event.target.value)}
            placeholder="قطعة، كيس، كجم..."
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-cost">التكلفة</Label>
          <Input
            id="product-cost"
            dir="ltr"
            type="number"
            min="0"
            step="0.001"
            inputMode="decimal"
            value={form.cost}
            onChange={(event) => setField("cost", event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-price">سعر البيع</Label>
          <Input
            id="product-price"
            dir="ltr"
            type="number"
            min="0"
            step="0.001"
            inputMode="decimal"
            value={form.price}
            onChange={(event) => setField("price", event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-stock">الكمية المتاحة</Label>
          <Input
            id="product-stock"
            dir="ltr"
            type="number"
            min="0"
            step="0.001"
            inputMode="decimal"
            value={form.stock}
            onChange={(event) => setField("stock", event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="product-min-stock">الحد الأدنى للمخزون</Label>
          <Input
            id="product-min-stock"
            dir="ltr"
            type="number"
            min="0"
            step="0.001"
            inputMode="decimal"
            value={form.minStock}
            onChange={(event) => setField("minStock", event.target.value)}
          />
        </div>
      </div>
      {formError ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      ) : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          إلغاء
        </Button>
        <Button type="submit" disabled={saveProduct.isPending}>
          {saveProduct.isPending ? "جارٍ الحفظ..." : product ? "حفظ التعديل" : "حفظ المنتج"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ProductDialog(props: ProductDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{props.product ? "تعديل المنتج" : "إضافة منتج"}</DialogTitle>
          <DialogDescription>
            أدخل بيانات صحيحة. تُحفظ التغييرات في هذا المتصفح فقط.
          </DialogDescription>
        </DialogHeader>
        {props.open ? (
          <ProductForm
            key={props.product?.id ?? "new-product"}
            product={props.product}
            categories={props.categories}
            onOpenChange={props.onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

type CategoryDialogProps = {
  open: boolean;
  category: StoredCategory | null;
  onOpenChange: (open: boolean) => void;
};

function CategoryForm({ category, onOpenChange }: Omit<CategoryDialogProps, "open">) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const saveCategory = useMutation({
    mutationFn: (input: CategoryInput) =>
      category
        ? catalogRepository.updateCategory(category.id, input)
        : catalogRepository.createCategory(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY });
    },
  });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    try {
      await saveCategory.mutateAsync({ name, description });
      toast.success(category ? "تم تعديل التصنيف وحفظه محلياً" : "تمت إضافة التصنيف وحفظه محلياً");
      onOpenChange(false);
    } catch (error) {
      const message = catalogErrorMessage(error);
      setFormError(message);
      toast.error("لم يتم حفظ التصنيف", { description: message });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="category-name">اسم التصنيف</Label>
        <Input
          id="category-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="مثال: مستلزمات منزلية"
          autoFocus
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="category-description">وصف التصنيف</Label>
        <Textarea
          id="category-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="وصف مختصر يساعدك على تنظيم المنتجات"
          rows={3}
        />
      </div>
      {formError ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {formError}
        </p>
      ) : null}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          إلغاء
        </Button>
        <Button type="submit" disabled={saveCategory.isPending}>
          {saveCategory.isPending ? "جارٍ الحفظ..." : category ? "حفظ التعديل" : "حفظ التصنيف"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CategoryDialog(props: CategoryDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{props.category ? "تعديل التصنيف" : "إضافة تصنيف"}</DialogTitle>
          <DialogDescription>تُحفظ التغييرات في هذا المتصفح فقط.</DialogDescription>
        </DialogHeader>
        {props.open ? (
          <CategoryForm
            key={props.category?.id ?? "new-category"}
            category={props.category}
            onOpenChange={props.onOpenChange}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export type DeleteCatalogTarget =
  | { kind: "product"; product: StoredProduct }
  | { kind: "category"; category: StoredCategory };

type DeleteCatalogDialogProps = {
  target: DeleteCatalogTarget | null;
  onOpenChange: (open: boolean) => void;
};

export function DeleteCatalogDialog({ target, onOpenChange }: DeleteCatalogDialogProps) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const deleteRecord = useMutation({
    mutationFn: async () => {
      if (!target) return;
      if (target.kind === "product") await catalogRepository.deleteProduct(target.product.id);
      else await catalogRepository.deleteCategory(target.category.id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEY });
    },
  });

  const confirmDelete = async () => {
    if (!target) return;
    setError(null);
    try {
      await deleteRecord.mutateAsync();
      toast.success(target.kind === "product" ? "تم حذف المنتج" : "تم حذف التصنيف");
      onOpenChange(false);
    } catch (deleteError) {
      const message = catalogErrorMessage(deleteError);
      setError(message);
      toast.error("تعذّر الحذف", { description: message });
    }
  };

  const name = target?.kind === "product" ? target.product.name : target?.category.name;
  const kindLabel = target?.kind === "product" ? "المنتج" : "التصنيف";

  return (
    <AlertDialog open={target !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>حذف {kindLabel}</AlertDialogTitle>
          <AlertDialogDescription>
            هل تريد حذف «{name}»؟ لا يمكن التراجع عن هذا الإجراء. لن يتم الحذف إذا كانت هناك
            ارتباطات تمنعه.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteRecord.isPending}>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={deleteRecord.isPending}
            onClick={(event) => {
              event.preventDefault();
              void confirmDelete();
            }}
          >
            {deleteRecord.isPending ? "جارٍ الحذف..." : "تأكيد الحذف"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
