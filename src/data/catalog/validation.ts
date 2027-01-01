import { CatalogError } from "./errors";
import type {
  Category,
  CategoryInput,
  Product,
  ProductInput,
  StoredCategory,
  StoredProduct,
} from "./types";

type UnknownRecord = Record<string, unknown>;

function recordOf(value: unknown): UnknownRecord {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new CatalogError("VALIDATION", "بيانات السجل غير صالحة.");
  }
  return value as UnknownRecord;
}

function requiredText(
  record: UnknownRecord,
  key: string,
  label: string,
  maxLength: number,
  minLength = 1,
): string {
  const value = record[key];
  if (typeof value !== "string") {
    throw new CatalogError("VALIDATION", `${label} مطلوب.`);
  }
  const text = value.trim();
  if (text.length < minLength) {
    throw new CatalogError(
      "VALIDATION",
      minLength > 1 ? `${label} يجب ألا يقل عن ${minLength} أحرف.` : `${label} مطلوب.`,
    );
  }
  if (text.length > maxLength) {
    throw new CatalogError("VALIDATION", `${label} يجب ألا يتجاوز ${maxLength} حرفاً.`);
  }
  return text;
}

function optionalText(
  record: UnknownRecord,
  key: string,
  label: string,
  maxLength: number,
): string {
  const value = record[key];
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") {
    throw new CatalogError("VALIDATION", `${label} غير صالح.`);
  }
  const text = value.trim();
  if (text.length > maxLength) {
    throw new CatalogError("VALIDATION", `${label} يجب ألا يتجاوز ${maxLength} حرفاً.`);
  }
  return text;
}

function numberField(
  record: UnknownRecord,
  key: string,
  label: string,
  allowZero: boolean,
): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new CatalogError("VALIDATION", `${label} يجب أن يكون رقماً صالحاً.`);
  }
  if (value < 0 || (!allowZero && value === 0)) {
    throw new CatalogError(
      "VALIDATION",
      allowZero ? `${label} لا يمكن أن يكون سالباً.` : `${label} يجب أن يكون أكبر من صفر.`,
    );
  }
  if (value > 1_000_000_000) {
    throw new CatalogError("VALIDATION", `${label} أكبر من الحد المسموح.`);
  }
  return value;
}

export function normalizeSku(value: string): string {
  return value.trim().toLocaleUpperCase("en-US");
}

export function normalizeCategoryName(value: string): string {
  return value.trim().toLocaleLowerCase();
}

export function parseProductInput(value: unknown): ProductInput {
  const record = recordOf(value);
  const barcode = optionalText(record, "barcode", "الباركود", 40);
  if (barcode && !/^\d+$/.test(barcode)) {
    throw new CatalogError("VALIDATION", "الباركود يجب أن يحتوي على أرقام فقط.");
  }

  return {
    name: requiredText(record, "name", "اسم المنتج", 120, 2),
    sku: normalizeSku(requiredText(record, "sku", "رمز المنتج", 50)),
    barcode,
    categoryId: requiredText(record, "categoryId", "التصنيف", 120),
    unit: requiredText(record, "unit", "وحدة القياس", 30),
    cost: numberField(record, "cost", "التكلفة", true),
    price: numberField(record, "price", "سعر البيع", false),
    stock: numberField(record, "stock", "الكمية", true),
    minStock: numberField(record, "minStock", "الحد الأدنى", true),
  };
}

export function parseCategoryInput(value: unknown): CategoryInput {
  const record = recordOf(value);
  return {
    name: requiredText(record, "name", "اسم التصنيف", 80, 2),
    description: optionalText(record, "description", "وصف التصنيف", 240),
  };
}

function corruptedProduct(error: unknown): never {
  if (error instanceof CatalogError && error.code === "VALIDATION") {
    throw new CatalogError(
      "CORRUPT_DATA",
      "توجد بيانات منتجات محلية غير صالحة. لم تُحذف بياناتك؛ أعد المحاولة أو راجع نسخة التخزين.",
    );
  }
  throw error;
}

function corruptedCategory(error: unknown): never {
  if (error instanceof CatalogError && error.code === "VALIDATION") {
    throw new CatalogError(
      "CORRUPT_DATA",
      "توجد بيانات تصنيفات محلية غير صالحة. لم تُحذف بياناتك؛ أعد المحاولة أو راجع نسخة التخزين.",
    );
  }
  throw error;
}

export function parseStoredProduct(value: unknown): StoredProduct {
  try {
    const record = recordOf(value);
    const input = parseProductInput(record);
    const origin = record["origin"];
    if (origin !== "demo" && origin !== "user") {
      throw new CatalogError("CORRUPT_DATA", "مصدر أحد المنتجات المحلية غير معروف.");
    }
    return {
      id: requiredText(record, "id", "معرّف المنتج", 120),
      ...input,
      createdAt: requiredText(record, "createdAt", "تاريخ إنشاء المنتج", 40),
      updatedAt: requiredText(record, "updatedAt", "تاريخ تعديل المنتج", 40),
      origin,
    };
  } catch (error) {
    return corruptedProduct(error);
  }
}

export function parseStoredCategory(value: unknown): StoredCategory {
  try {
    const record = recordOf(value);
    const input = parseCategoryInput(record);
    const origin = record["origin"];
    if (origin !== "demo" && origin !== "user") {
      throw new CatalogError("CORRUPT_DATA", "مصدر أحد التصنيفات المحلية غير معروف.");
    }
    return {
      id: requiredText(record, "id", "معرّف التصنيف", 120),
      ...input,
      createdAt: requiredText(record, "createdAt", "تاريخ إنشاء التصنيف", 40),
      updatedAt: requiredText(record, "updatedAt", "تاريخ تعديل التصنيف", 40),
      origin,
    };
  } catch (error) {
    return corruptedCategory(error);
  }
}

export function assertProductUniqueness(
  products: Product[],
  candidate: ProductInput,
  excludeId?: string,
): void {
  const sku = normalizeSku(candidate.sku);
  if (products.some((product) => product.id !== excludeId && normalizeSku(product.sku) === sku)) {
    throw new CatalogError("DUPLICATE_SKU", "رمز المنتج مستخدم بالفعل. أدخل رمزاً مختلفاً.");
  }

  const barcode = candidate.barcode.trim();
  if (
    barcode &&
    products.some((product) => product.id !== excludeId && product.barcode.trim() === barcode)
  ) {
    throw new CatalogError("DUPLICATE_BARCODE", "الباركود مستخدم بالفعل لمنتج آخر.");
  }
}

export function assertCategoryUniqueness(
  categories: Category[],
  candidate: CategoryInput,
  excludeId?: string,
): void {
  const name = normalizeCategoryName(candidate.name);
  if (
    categories.some(
      (category) => category.id !== excludeId && normalizeCategoryName(category.name) === name,
    )
  ) {
    throw new CatalogError("DUPLICATE_CATEGORY", "يوجد تصنيف بهذا الاسم بالفعل.");
  }
}
