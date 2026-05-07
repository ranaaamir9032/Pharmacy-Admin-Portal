import {
  extractPaginatedList,
  type PaginatedListMeta,
} from '@/lib/utils/paginated-list-response';

export type MedicinesListMeta = PaginatedListMeta;

/** @deprecated Use extractPaginatedList — kept for call-site clarity */
export function extractMedicinesList(body: unknown) {
  return extractPaginatedList(body);
}
