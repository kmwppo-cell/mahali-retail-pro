import { queryOptions, useQuery } from "@tanstack/react-query";

import { catalogRepository } from "@/data/catalog";

export const CATALOG_QUERY_KEY = ["catalog", "local"] as const;

/** Client-only query: IndexedDB is never opened during SSR. */
export const catalogQueryOptions = queryOptions({
  queryKey: CATALOG_QUERY_KEY,
  queryFn: () => catalogRepository.load(),
  staleTime: Infinity,
  gcTime: 30 * 60 * 1000,
  retry: false,
  refetchOnWindowFocus: false,
});

export function useCatalog() {
  return useQuery(catalogQueryOptions);
}
