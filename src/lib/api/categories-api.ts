/**
 * Categories API Service
 * List endpoints return storefront shape: { success, data: { data, total, page, limit, totalPages } }
 */

import axiosInstance from './axios-instance';
import {
  extractPaginatedList,
  type PaginatedListMeta,
} from '@/lib/utils/paginated-list-response';

export type { PaginatedListMeta };

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  parent?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  displayType?: string;
  description?: string;
  thumbnailUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ParentCategory {
  id: string;
  name: string;
  slug: string;
}

export interface CreateCategoryData {
  name: string;
  slug?: string;
  parent_id?: string | null;
  description?: string;
  display_type?: string;
  thumbnail_url?: string;
}

export interface CreateParentCategoryData {
  name: string;
  slug?: string;
}

export type CategoryListResult<T> = {
  items: T[];
  meta?: PaginatedListMeta;
};

class CategoriesAPI {
  async getCategories(options?: {
    parentsOnly?: boolean;
    parentId?: string;
    includeChildren?: boolean;
    page?: number;
    limit?: number;
  }): Promise<CategoryListResult<Category>> {
    const params = new URLSearchParams();
    if (options?.parentsOnly) {
      params.append('parents_only', 'true');
    }
    if (options?.parentId) {
      params.append('parent_id', options.parentId);
    }
    if (options?.includeChildren) {
      params.append('include_children', 'true');
    }
    if (options?.page != null) {
      params.append('page', String(options.page));
    }
    if (options?.limit != null) {
      params.append('limit', String(options.limit));
    }

    const queryString = params.toString();
    const url = `/api/categories${queryString ? `?${queryString}` : ''}`;

    const response = await axiosInstance.get<any>(url);
    return extractPaginatedList(response.data) as CategoryListResult<Category>;
  }

  async getParentCategories(options?: {
    page?: number;
    limit?: number;
  }): Promise<CategoryListResult<ParentCategory>> {
    const params = new URLSearchParams();
    params.set('include_children', 'true');
    if (options?.page != null) params.append('page', String(options.page));
    if (options?.limit != null) params.append('limit', String(options.limit));

    const url = `/api/parent-categories?${params.toString()}`;

    const response = await axiosInstance.get<any>(url);
    return extractPaginatedList(response.data) as CategoryListResult<ParentCategory>;
  }

  async createCategory(data: CreateCategoryData): Promise<Category> {
    const response = await axiosInstance.post<any>('/api/categories', data);
    const responseData = response.data;

    if (responseData?.data && typeof responseData.data === 'object') {
      return responseData.data;
    }

    if (responseData?.id || responseData?.name) {
      return responseData;
    }

    if (responseData?.category) {
      return responseData.category;
    }

    console.warn('[CategoriesAPI] Unexpected create category response format:', responseData);
    throw new Error('Invalid response format from server');
  }

  async createParentCategory(data: CreateParentCategoryData): Promise<ParentCategory> {
    const response = await axiosInstance.post<any>('/api/parent-categories/quick', data);
    const responseData = response.data;

    if (responseData?.data && typeof responseData.data === 'object') {
      return responseData.data;
    }

    if (responseData?.id || responseData?.name) {
      return responseData;
    }

    if (responseData?.category) {
      return responseData.category;
    }

    console.warn('[CategoriesAPI] Unexpected create category response format:', responseData);
    throw new Error('Invalid response format from server');
  }

  async getCategory(id: string): Promise<Category> {
    const response = await axiosInstance.get<any>(`/api/categories/${id}`);
    const data = response.data;

    if (data?.id || data?.name) {
      return data;
    }

    if (data?.data && (data.data.id || data.data.name)) {
      return data.data;
    }

    if (data?.category && (data.category.id || data.category.name)) {
      return data.category;
    }

    console.warn('[CategoriesAPI] Unexpected getCategory response format:', data);
    throw new Error('Invalid response format from server');
  }

  async updateCategory(id: string, data: Partial<CreateCategoryData>): Promise<Category> {
    const response = await axiosInstance.put<any>(`/api/categories/${id}`, data);
    const responseData = response.data;

    if (responseData?.data && typeof responseData.data === 'object') {
      return responseData.data;
    }

    if (responseData?.id || responseData?.name) {
      return responseData;
    }

    if (responseData?.category) {
      return responseData.category;
    }

    console.warn('[CategoriesAPI] Unexpected update category response format:', responseData);
    throw new Error('Invalid response format from server');
  }

  async deleteCategory(id: string): Promise<{ message: string }> {
    const response = await axiosInstance.delete<any>(`/api/categories/${id}`);
    const responseData = response.data;

    if (responseData?.message) {
      return { message: responseData.message };
    }

    if (typeof responseData === 'string') {
      return { message: responseData };
    }

    return { message: 'Category deleted successfully' };
  }

  async getChildCategories(options?: {
    page?: number;
    limit?: number;
  }): Promise<CategoryListResult<Category>> {
    const params = new URLSearchParams();
    if (options?.page != null) params.append('page', String(options.page));
    if (options?.limit != null) params.append('limit', String(options.limit));

    const queryString = params.toString();
    const url = `/api/categories/children${queryString ? `?${queryString}` : ''}`;

    const response = await axiosInstance.get<any>(url);
    return extractPaginatedList(response.data) as CategoryListResult<Category>;
  }

  async getParentCategoriesDirect(): Promise<ParentCategory[]> {
    const { backendAxiosInstance } = await import('./axios-instance');
    const response = await backendAxiosInstance.get<unknown>(
      '/parent-categories?include_children=true'
    );
    const { items } = extractPaginatedList(response.data);
    return items as ParentCategory[];
  }

  async createParentCategoryDirect(data: CreateParentCategoryData): Promise<ParentCategory> {
    const { backendAxiosInstance } = await import('./axios-instance');
    const response = await backendAxiosInstance.post<ParentCategory>(
      '/parent-categories/quick',
      data
    );
    return response.data;
  }
}

export const categoriesAPI = new CategoriesAPI();
