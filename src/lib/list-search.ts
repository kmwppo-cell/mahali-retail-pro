import { z } from "zod";

/** Shared URL state for list pages: search text and page number. */
export const listSearchSchema = z.object({
  q: z.string().optional(),
  page: z.number().default(1).catch(1),
});

export type ListSearchPatch = { q?: string; page?: number };

type ListSearchInput = { q?: string | undefined; page?: number | undefined };

/** Merges a change into the current search; a new query returns to the first page. */
export function mergeListSearch(
  prev: ListSearchInput,
  patch: ListSearchPatch,
): { q?: string; page?: number } {
  const q = patch.q !== undefined ? patch.q : (prev.q ?? "");
  const page = patch.page ?? (patch.q !== undefined ? 1 : (prev.page ?? 1));
  return {
    ...(q ? { q } : {}),
    ...(page > 1 ? { page } : {}),
  };
}
