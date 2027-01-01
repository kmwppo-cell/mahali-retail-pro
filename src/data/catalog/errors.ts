export type CatalogErrorCode =
  | "VALIDATION"
  | "CORRUPT_DATA"
  | "STORAGE"
  | "NOT_FOUND"
  | "CATEGORY_NOT_FOUND"
  | "DUPLICATE_SKU"
  | "DUPLICATE_BARCODE"
  | "DUPLICATE_CATEGORY"
  | "CATEGORY_IN_USE"
  | "PRODUCT_LINKED";

/** An expected, user-actionable catalog failure. Messages are safe to show in the UI. */
export class CatalogError extends Error {
  readonly code: CatalogErrorCode;

  constructor(code: CatalogErrorCode, message: string) {
    super(message);
    this.name = "CatalogError";
    this.code = code;
  }
}

const STORAGE_MESSAGE =
  "تعذّر الوصول إلى التخزين المحلي. لم تُحذف بياناتك؛ حاول مرة أخرى أو تحقّق من إعدادات المتصفح.";

export function toCatalogStorageError(error: unknown): CatalogError {
  if (error instanceof CatalogError) return error;
  if (error instanceof Error && error.name === "QuotaExceededError") {
    return new CatalogError(
      "STORAGE",
      "مساحة التخزين المحلية ممتلئة. لم تُحذف بياناتك؛ حرّر مساحة ثم أعد المحاولة.",
    );
  }
  return new CatalogError("STORAGE", STORAGE_MESSAGE);
}

export function catalogErrorMessage(error: unknown): string {
  if (error instanceof CatalogError) return error.message;
  if (error instanceof Error && error.name === "QuotaExceededError") {
    return "مساحة التخزين المحلية ممتلئة. لم تُحذف بياناتك؛ حرّر مساحة ثم أعد المحاولة.";
  }
  return STORAGE_MESSAGE;
}
