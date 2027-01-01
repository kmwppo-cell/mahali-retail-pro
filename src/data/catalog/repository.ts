import type {
  CategoryInput,
  CatalogSnapshot,
  ProductInput,
  StoredCategory,
  StoredProduct,
} from "./types";

/** Boundary used by pages. A remote implementation can replace it without rewriting the screens. */
export interface CatalogRepository {
  load(): Promise<CatalogSnapshot>;
  createProduct(input: ProductInput): Promise<StoredProduct>;
  updateProduct(id: string, input: ProductInput): Promise<StoredProduct>;
  deleteProduct(id: string): Promise<void>;
  createCategory(input: CategoryInput): Promise<StoredCategory>;
  updateCategory(id: string, input: CategoryInput): Promise<StoredCategory>;
  deleteCategory(id: string): Promise<void>;
}
