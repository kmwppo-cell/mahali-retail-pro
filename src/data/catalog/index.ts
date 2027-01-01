export { catalogErrorMessage, CatalogError, toCatalogStorageError } from "./errors";
export { closeCatalogDatabase, IndexedDbCatalogRepository, catalogRepository } from "./indexeddb";
export type { CatalogRepository } from "./repository";
export {
  assertCategoryUniqueness,
  assertProductUniqueness,
  normalizeSku,
  parseCategoryInput,
  parseProductInput,
  parseStoredCategory,
  parseStoredProduct,
} from "./validation";
export * from "./types";
