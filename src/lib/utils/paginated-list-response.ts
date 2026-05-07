export type PaginatedListMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/**
 * Normalizes storefront list responses:
 * { success, data: { data: T[], total, page, limit, totalPages } }
 * Plus legacy: raw array, { data: T[] }, { medicines: T[] }, { categories: T[] }
 */
export function extractPaginatedList(body: unknown): {
  items: unknown[];
  meta?: PaginatedListMeta;
} {
  if (body == null) return { items: [] };
  if (Array.isArray(body)) return { items: body };

  if (typeof body !== 'object') return { items: [] };
  const o = body as Record<string, unknown>;
  const inner = o.data;

  if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
    const page = inner as Record<string, unknown>;
    if (Array.isArray(page.data)) {
      const rows = page.data;
      return {
        items: rows,
        meta: {
          total: Number(page.total ?? rows.length),
          page: Number(page.page ?? 1),
          limit: Number(page.limit ?? rows.length),
          totalPages: Number(page.totalPages ?? 1),
        },
      };
    }
  }

  if (Array.isArray(inner)) return { items: inner };
  if (Array.isArray(o.medicines)) return { items: o.medicines };
  if (Array.isArray(o.categories)) return { items: o.categories };
  if (Array.isArray(o.parentCategories)) return { items: o.parentCategories };

  return { items: [] };
}
