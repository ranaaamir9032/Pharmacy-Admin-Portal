/**
 * Parent categories — backed by Express `/parent-categories` (proxied via Next `/api/parent-categories`).
 */

import axiosInstance from './axios-instance';
import {
  extractPaginatedList,
  type PaginatedListMeta,
} from '@/lib/utils/paginated-list-response';

export type { PaginatedListMeta };

export interface ParentCategoryRow {
  id: string;
  name: string;
  slug: string;
  children?: unknown[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateParentCategoryPayload {
  name: string;
  slug?: string;
}

function unwrapEntity<T extends { id?: string }>(raw: unknown): T {
  if (raw && typeof raw === 'object') {
    const o = raw as Record<string, unknown>;
    if (o.id && typeof o.id === 'string') return o as T;
    if (o.data && typeof o.data === 'object') return unwrapEntity<T>(o.data);
  }
  return raw as T;
}

export type ParentCategoryListResult = {
  items: ParentCategoryRow[];
  meta?: PaginatedListMeta;
};

class ParentCategoriesAPI {
  async list(options?: {
    page?: number;
    limit?: number;
    includeChildren?: boolean;
  }): Promise<ParentCategoryListResult> {
    const params = new URLSearchParams();
    params.set(
      'include_children',
      options?.includeChildren === false ? 'false' : 'true'
    );
    if (options?.page != null) params.append('page', String(options.page));
    if (options?.limit != null) params.append('limit', String(options.limit));

    const response = await axiosInstance.get<unknown>(
      `/api/parent-categories?${params.toString()}`
    );
    const { items, meta } = extractPaginatedList(response.data);
    return {
      items: items as ParentCategoryRow[],
      meta,
    };
  }

  async getById(id: string): Promise<ParentCategoryRow> {
    const response = await axiosInstance.get<unknown>(
      `/api/parent-categories/${id}`
    );
    return unwrapEntity<ParentCategoryRow>(response.data);
  }

  async create(data: CreateParentCategoryPayload): Promise<ParentCategoryRow> {
    const response = await axiosInstance.post<unknown>(
      '/api/parent-categories',
      data
    );
    return unwrapEntity<ParentCategoryRow>(response.data);
  }

  async update(
    id: string,
    data: Partial<CreateParentCategoryPayload>
  ): Promise<ParentCategoryRow> {
    const response = await axiosInstance.put<unknown>(
      `/api/parent-categories/${id}`,
      data
    );
    return unwrapEntity<ParentCategoryRow>(response.data);
  }

  async delete(id: string): Promise<{ message?: string }> {
    const response = await axiosInstance.delete<unknown>(
      `/api/parent-categories/${id}`
    );
    const d = response.data as { message?: string } | undefined;
    return d && typeof d === 'object' ? d : { message: 'Deleted' };
  }
}

export const parentCategoriesAPI = new ParentCategoriesAPI();
