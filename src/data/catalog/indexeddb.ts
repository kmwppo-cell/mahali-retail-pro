import { categories as demoCategories, products as demoProducts } from "@/data/demo";

import { CatalogError, toCatalogStorageError } from "./errors";
import type { CatalogRepository } from "./repository";
import {
  assertCategoryUniqueness,
  assertProductUniqueness,
  parseCategoryInput,
  parseProductInput,
  parseStoredCategory,
  parseStoredProduct,
} from "./validation";
import {
  CATALOG_SCHEMA_VERSION,
  type CatalogSnapshot,
  type CategoryInput,
  type ProductInput,
  type StoredCategory,
  type StoredProduct,
} from "./types";

const DATABASE_NAME = "mahali-pro-catalog";
const PRODUCTS = "products";
const CATEGORIES = "categories";
const PRODUCT_REFERENCES = "productReferences";
const META = "meta";

let database: IDBDatabase | null = null;
let databasePromise: Promise<IDBDatabase> | null = null;

function createId(prefix: string): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  return `${prefix}_${uuid ?? `${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`}`;
}

function getFactory(): IDBFactory {
  const factory = globalThis.indexedDB;
  if (!factory) {
    throw new CatalogError(
      "STORAGE",
      "التخزين المحلي غير متاح في هذا المتصفح. لم تُحذف بياناتك؛ فعّل التخزين المحلي ثم أعد المحاولة.",
    );
  }
  return factory;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(toCatalogStorageError(request.error));
  });
}

function readAll(store: IDBObjectStore): Promise<unknown[]> {
  return requestResult(store.getAll()) as Promise<unknown[]>;
}

function seedDatabase(transaction: IDBTransaction): void {
  const now = new Date().toISOString();
  const categoryStore = transaction.objectStore(CATEGORIES);
  const productStore = transaction.objectStore(PRODUCTS);

  for (const category of demoCategories) {
    categoryStore.add({
      ...category,
      createdAt: now,
      updatedAt: now,
      origin: "demo",
    } satisfies StoredCategory);
  }
  for (const product of demoProducts) {
    productStore.add({
      ...product,
      createdAt: now,
      updatedAt: now,
      origin: "demo",
    } satisfies StoredProduct);
  }
  transaction.objectStore(META).put({ key: "schemaVersion", value: CATALOG_SCHEMA_VERSION });
}

function openDatabase(): Promise<IDBDatabase> {
  if (databasePromise) return databasePromise;

  const opening = new Promise<IDBDatabase>((resolve, reject) => {
    let request: IDBOpenDBRequest;
    try {
      request = getFactory().open(DATABASE_NAME, CATALOG_SCHEMA_VERSION);
    } catch (error) {
      reject(toCatalogStorageError(error));
      return;
    }

    request.onupgradeneeded = (event) => {
      const db = request.result;
      const transaction = request.transaction;
      if (!transaction) {
        reject(toCatalogStorageError(new Error("Missing upgrade transaction")));
        return;
      }

      try {
        if (!db.objectStoreNames.contains(CATEGORIES)) {
          db.createObjectStore(CATEGORIES, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(PRODUCTS)) {
          const store = db.createObjectStore(PRODUCTS, { keyPath: "id" });
          store.createIndex("categoryId", "categoryId", { unique: false });
        }
        if (!db.objectStoreNames.contains(PRODUCT_REFERENCES)) {
          const store = db.createObjectStore(PRODUCT_REFERENCES, { keyPath: "id" });
          store.createIndex("productId", "productId", { unique: false });
        }
        if (!db.objectStoreNames.contains(META)) {
          db.createObjectStore(META, { keyPath: "key" });
        }

        // Seed only a newly created database. Deleting every record must not bring demo data back.
        if (event.oldVersion === 0) seedDatabase(transaction);
        transaction.objectStore(META).put({ key: "schemaVersion", value: CATALOG_SCHEMA_VERSION });
      } catch (error) {
        transaction.abort();
        reject(toCatalogStorageError(error));
      }
    };

    request.onerror = () => reject(toCatalogStorageError(request.error));
    request.onblocked = () =>
      reject(
        new CatalogError(
          "STORAGE",
          "التخزين المحلي مستخدم في نافذة أخرى. أغلق النوافذ القديمة ثم أعد المحاولة.",
        ),
      );
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        if (database === db) {
          database = null;
          databasePromise = null;
        }
      };
      database = db;
      resolve(db);
    };
  });

  databasePromise = opening.catch((error: unknown) => {
    databasePromise = null;
    throw error;
  });
  return databasePromise;
}

/** Closes the local connection; useful when a future schema migration or a test needs a clean reopen. */
export function closeCatalogDatabase(): void {
  database?.close();
  database = null;
  const pending = databasePromise;
  databasePromise = null;
  if (pending) void pending.then((db) => db.close()).catch(() => undefined);
}

async function runTransaction<T>(
  storeNames: string[],
  mode: IDBTransactionMode,
  work: (transaction: IDBTransaction) => Promise<T>,
): Promise<T> {
  const db = database ?? (await openDatabase());
  return new Promise<T>((resolve, reject) => {
    let transaction: IDBTransaction;
    try {
      transaction = db.transaction(storeNames, mode);
    } catch (error) {
      reject(toCatalogStorageError(error));
      return;
    }

    let result!: T;
    let failure: unknown;
    let failed = false;

    transaction.oncomplete = () => {
      if (failed) reject(failure);
      else resolve(result);
    };
    transaction.onabort = () => {
      reject(failed ? failure : toCatalogStorageError(transaction.error));
    };
    // Individual request handlers preserve the useful Arabic error; the abort handler ends the transaction.
    transaction.onerror = () => undefined;

    void Promise.resolve()
      .then(() => work(transaction))
      .then((value) => {
        result = value;
      })
      .catch((error: unknown) => {
        failed = true;
        failure = error;
        try {
          transaction.abort();
        } catch {
          reject(error);
        }
      });
  });
}

function sortCatalog(snapshot: CatalogSnapshot): CatalogSnapshot {
  return {
    ...snapshot,
    categories: snapshot.categories.sort((a, b) => a.name.localeCompare(b.name, "ar")),
    products: snapshot.products.sort((a, b) => a.name.localeCompare(b.name, "ar")),
  };
}

export class IndexedDbCatalogRepository implements CatalogRepository {
  async load(): Promise<CatalogSnapshot> {
    return runTransaction([PRODUCTS, CATEGORIES, META], "readonly", async (transaction) => {
      const [productRows, categoryRows, versionRow] = await Promise.all([
        readAll(transaction.objectStore(PRODUCTS)),
        readAll(transaction.objectStore(CATEGORIES)),
        requestResult(transaction.objectStore(META).get("schemaVersion")) as Promise<
          { value?: unknown } | undefined
        >,
      ]);
      if (versionRow?.value !== CATALOG_SCHEMA_VERSION) {
        throw new CatalogError(
          "CORRUPT_DATA",
          "إصدار التخزين المحلي غير مدعوم. لم تُحذف بياناتك؛ يلزم ترقية المخطط قبل القراءة.",
        );
      }

      return sortCatalog({
        schemaVersion: CATALOG_SCHEMA_VERSION,
        products: productRows.map(parseStoredProduct),
        categories: categoryRows.map(parseStoredCategory),
      });
    });
  }

  async createProduct(value: ProductInput): Promise<StoredProduct> {
    const input = parseProductInput(value);
    return runTransaction([PRODUCTS, CATEGORIES], "readwrite", async (transaction) => {
      const category = await requestResult(transaction.objectStore(CATEGORIES).get(input.categoryId));
      if (!category) {
        throw new CatalogError("CATEGORY_NOT_FOUND", "التصنيف المحدد غير موجود. اختر تصنيفاً صالحاً.");
      }
      const products = (await readAll(transaction.objectStore(PRODUCTS))).map(parseStoredProduct);
      assertProductUniqueness(products, input);

      const now = new Date().toISOString();
      const product: StoredProduct = {
        id: createId("prod"),
        ...input,
        createdAt: now,
        updatedAt: now,
        origin: "user",
      };
      await requestResult(transaction.objectStore(PRODUCTS).add(product));
      return product;
    });
  }

  async updateProduct(id: string, value: ProductInput): Promise<StoredProduct> {
    const input = parseProductInput(value);
    return runTransaction([PRODUCTS, CATEGORIES], "readwrite", async (transaction) => {
      const store = transaction.objectStore(PRODUCTS);
      const existingRow = await requestResult(store.get(id));
      if (!existingRow) {
        throw new CatalogError("NOT_FOUND", "المنتج غير موجود. ربما حُذف من نافذة أخرى.");
      }
      const existing = parseStoredProduct(existingRow);
      const category = await requestResult(transaction.objectStore(CATEGORIES).get(input.categoryId));
      if (!category) {
        throw new CatalogError("CATEGORY_NOT_FOUND", "التصنيف المحدد غير موجود. اختر تصنيفاً صالحاً.");
      }
      const products = (await readAll(store)).map(parseStoredProduct);
      assertProductUniqueness(products, input, id);

      const product: StoredProduct = {
        ...existing,
        ...input,
        updatedAt: new Date().toISOString(),
        origin: "user",
      };
      await requestResult(store.put(product));
      return product;
    });
  }

  async deleteProduct(id: string): Promise<void> {
    return runTransaction([PRODUCTS, PRODUCT_REFERENCES], "readwrite", async (transaction) => {
      const store = transaction.objectStore(PRODUCTS);
      const existing = await requestResult(store.get(id));
      if (!existing) {
        throw new CatalogError("NOT_FOUND", "المنتج غير موجود. ربما حُذف من نافذة أخرى.");
      }
      const references = await requestResult(
        transaction.objectStore(PRODUCT_REFERENCES).index("productId").getAll(id),
      );
      if (references.length > 0) {
        throw new CatalogError(
          "PRODUCT_LINKED",
          "لا يمكن حذف المنتج لأنه مرتبط بعمليات محفوظة. احذف الارتباطات أولاً.",
        );
      }
      await requestResult(store.delete(id));
    });
  }

  async createCategory(value: CategoryInput): Promise<StoredCategory> {
    const input = parseCategoryInput(value);
    return runTransaction([CATEGORIES], "readwrite", async (transaction) => {
      const store = transaction.objectStore(CATEGORIES);
      const categories = (await readAll(store)).map(parseStoredCategory);
      assertCategoryUniqueness(categories, input);
      const now = new Date().toISOString();
      const category: StoredCategory = {
        id: createId("cat"),
        ...input,
        createdAt: now,
        updatedAt: now,
        origin: "user",
      };
      await requestResult(store.add(category));
      return category;
    });
  }

  async updateCategory(id: string, value: CategoryInput): Promise<StoredCategory> {
    const input = parseCategoryInput(value);
    return runTransaction([CATEGORIES], "readwrite", async (transaction) => {
      const store = transaction.objectStore(CATEGORIES);
      const existingRow = await requestResult(store.get(id));
      if (!existingRow) {
        throw new CatalogError("NOT_FOUND", "التصنيف غير موجود. ربما حُذف من نافذة أخرى.");
      }
      const existing = parseStoredCategory(existingRow);
      const categories = (await readAll(store)).map(parseStoredCategory);
      assertCategoryUniqueness(categories, input, id);
      const category: StoredCategory = {
        ...existing,
        ...input,
        updatedAt: new Date().toISOString(),
        origin: "user",
      };
      await requestResult(store.put(category));
      return category;
    });
  }

  async deleteCategory(id: string): Promise<void> {
    return runTransaction([CATEGORIES, PRODUCTS], "readwrite", async (transaction) => {
      const categoryStore = transaction.objectStore(CATEGORIES);
      const existing = await requestResult(categoryStore.get(id));
      if (!existing) {
        throw new CatalogError("NOT_FOUND", "التصنيف غير موجود. ربما حُذف من نافذة أخرى.");
      }
      const linkedProducts = await requestResult(
        transaction.objectStore(PRODUCTS).index("categoryId").getAll(id),
      );
      if (linkedProducts.length > 0) {
        throw new CatalogError(
          "CATEGORY_IN_USE",
          `لا يمكن حذف التصنيف لأنه مرتبط بـ ${linkedProducts.length} منتج. انقل المنتجات أولاً.`,
        );
      }
      await requestResult(categoryStore.delete(id));
    });
  }
}

export const catalogRepository: CatalogRepository = new IndexedDbCatalogRepository();
