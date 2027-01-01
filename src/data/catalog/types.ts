/** The local catalog schema version. Future migrations are handled by the repository. */
export const CATALOG_SCHEMA_VERSION = 1;

export type RecordOrigin = "demo" | "user";

export type Category = {
  id: string;
  name: string;
  description: string;
};

export type Product = {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  categoryId: string;
  unit: string;
  cost: number;
  price: number;
  stock: number;
  minStock: number;
};

export type StoredCategory = Category & {
  createdAt: string;
  updatedAt: string;
  origin: RecordOrigin;
};

export type StoredProduct = Product & {
  createdAt: string;
  updatedAt: string;
  origin: RecordOrigin;
};

export type CatalogSnapshot = {
  schemaVersion: number;
  categories: StoredCategory[];
  products: StoredProduct[];
};

export type CategoryInput = Omit<Category, "id">;
export type ProductInput = Omit<Product, "id">;

/** A generic future link to a sale, purchase or another document; no such documents are built here. */
export type ProductReference = {
  id: string;
  productId: string;
  kind: string;
  label: string;
};
