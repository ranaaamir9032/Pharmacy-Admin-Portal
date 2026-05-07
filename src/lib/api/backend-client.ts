/**
 * Backend API Client
 * Handles all communication with the separate backend API (Express, etc.).
 *
 * Must NOT point at this Next.js app — same-origin requests get HTML (e.g. sign-in) and JSON.parse fails.
 */

export function getBackendApiBaseUrl(): string {
  const raw =
    process.env.BACKEND_API_URL?.trim() ||
    process.env.BACKEND_URL?.trim() ||
    process.env.NEXT_PUBLIC_BACKEND_URL?.trim();

  if (raw) {
    const base = raw.replace(/\/$/, '');
    return base.endsWith('/api') ? base : `${base}/api`;
  }

  // Avoid localhost:3000: that is usually this Next.js dev server → HTML redirects, not JSON.
  const devFallback = 'http://127.0.0.1:4000/api';
  if (process.env.NODE_ENV === 'development') {
    console.warn(
      `[BackendClient] Set BACKEND_API_URL in .env.local to your real API (e.g. http://localhost:5000). ` +
        `Using fallback ${devFallback}.`
    );
  }
  return devFallback;
}

export class BackendClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = getBackendApiBaseUrl();
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Check for token in options.headers first (passed from API route)
    let token: string | null = null;
    
    if (options.headers) {
      if (options.headers instanceof Headers) {
        token = options.headers.get('Authorization')?.replace('Bearer ', '') || null;
      } else if (typeof options.headers === 'object') {
        const authHeader = (options.headers as Record<string, string>)['Authorization'];
        if (authHeader) {
          token = authHeader.replace('Bearer ', '');
        }
      }
    }
    
    // Fallback to localStorage token (client-side only)
    if (!token && typeof window !== 'undefined') {
      token = localStorage.getItem('token');
    }
    
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    // Merge headers properly - options.headers take precedence
    const mergedHeaders: Record<string, string> = {
      ...defaultHeaders,
    };

    if (options.headers) {
      if (options.headers instanceof Headers) {
        options.headers.forEach((value, key) => {
          mergedHeaders[key] = value;
        });
      } else if (typeof options.headers === 'object') {
        // Merge but don't override Authorization if it's already set
        Object.entries(options.headers as Record<string, string>).forEach(([key, value]) => {
          if (key === 'Authorization' && !value.startsWith('Bearer ')) {
            mergedHeaders[key] = `Bearer ${value}`;
          } else {
            mergedHeaders[key] = value;
          }
        });
      }
    }

    const config: RequestInit = {
      ...options,
      headers: mergedHeaders,
    };

    // Add timeout to fetch request (25 seconds to be under axios timeout)
    const timeoutMs = 25000;
    const controller = new AbortController();
    let timeoutId: NodeJS.Timeout | null = null;

    try {
      console.log(`[BackendClient] Making request to: ${url}`, {
        method: config.method || 'GET',
        headers: config.headers,
      });

      timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      console.log(`[BackendClient] Response status: ${response.status}`, {
        ok: response.ok,
        statusText: response.statusText,
      });

      const bodyText = await response.text();

      if (!response.ok) {
        let errorData: any;
        try {
          errorData = bodyText ? JSON.parse(bodyText) : {};
        } catch {
          errorData = {
            error: response.statusText,
            status: response.status,
            raw: bodyText?.slice(0, 200),
          };
        }
        
        console.error(`[BackendClient] Error response:`, JSON.stringify(errorData, null, 2));
        
        // Extract the actual error message from nested structures
        let errorMessage = `Request failed with status ${response.status}`;
        
        if (errorData.error) {
          if (typeof errorData.error === 'string') {
            errorMessage = errorData.error;
          } else if (errorData.error.message) {
            errorMessage = errorData.error.message;
          } else {
            errorMessage = JSON.stringify(errorData.error);
          }
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
        
        // Create a more detailed error object
        const error = new Error(errorMessage);
        (error as any).status = response.status;
        (error as any).data = errorData;
        (error as any).response = errorData;
        throw error;
      }

      if (!bodyText?.trim()) {
        return {} as T;
      }

      try {
        const data = JSON.parse(bodyText) as T;
        console.log(`[BackendClient] Success response:`, data);
        return data;
      } catch {
        const start = bodyText.trimStart().slice(0, 20).toLowerCase();
        if (start.startsWith('<!doctype') || start.startsWith('<html')) {
          throw new Error(
            `Backend returned HTML instead of JSON (${url}). ` +
              `BACKEND_API_URL is probably the same host/port as this Next.js app. ` +
              `Set BACKEND_API_URL in .env.local to your real API base (e.g. http://localhost:5000 or http://127.0.0.1:4000).`
          );
        }
        throw new Error(`Invalid JSON from backend: ${bodyText.slice(0, 120)}…`);
      }
    } catch (error: any) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      
      // Handle timeout/abort errors
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        const timeoutError = new Error(`Request timeout: Backend did not respond within ${timeoutMs}ms`);
        (timeoutError as any).status = 504;
        (timeoutError as any).data = { error: 'Gateway Timeout', message: 'Backend server did not respond in time' };
        throw timeoutError;
      }

      // Handle network errors
      if (error.message?.includes('fetch') || error.message?.includes('network')) {
        const networkError = new Error(`Network error: Unable to connect to backend at ${url}`);
        (networkError as any).status = 503;
        (networkError as any).data = { error: 'Service Unavailable', message: 'Backend server is not reachable' };
        throw networkError;
      }

      console.error(`[BackendClient] Request failed [${endpoint}]:`, {
        message: error?.message,
        stack: error?.stack,
        url,
      });
      throw error;
    }
  }

  // Auth endpoints
  async register(data: {
    name: string;
    email: string;
    password: string;
  }) {
    return this.request<{ message: string; user: { id: string; email: string; name: string } }>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
  }

  async login(credentials: {
    email: string;
    password: string;
  }) {
    // Accept flexible response format
    return this.request<any>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      }
    );
  }

  async getCurrentUser(token: string) {
    return this.request<{ id: string; email: string; name: string }>(
      '/auth/me',
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  async logout(token: string) {
    return this.request<{ message: string; success: boolean }>(
      '/auth/logout',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // Products endpoints
  async getProducts() {
    return this.request<any[]>('/products');
  }

  async getProduct(id: string) {
    return this.request<any>(`/products/${id}`);
  }

  async createProduct(data: any) {
    return this.request<any>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProduct(id: string, data: any) {
    return this.request<any>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProduct(id: string) {
    return this.request<{ message: string }>(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Categories endpoints
  async getCategories() {
    return this.request<any[]>('/categories');
  }

  async getCategory(id: string) {
    return this.request<any>(`/categories/${id}`);
  }

  async createCategory(
    data: {
      name: string;
      slug?: string;
      parentId?: string;
      type?: string;
      description?: string;
      images?: string;
    },
    token?: string
  ) {
    return this.request<any>('/categories', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: JSON.stringify(data),
    });
  }

  async getParentCategories(token?: string, queryString = 'include_children=true') {
    const qs = queryString.startsWith('?') ? queryString : `?${queryString}`;
    return this.request<unknown>(`/parent-categories${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }

  async createParentCategory(
    data: {
      name: string;
      slug?: string;
    },
    token?: string
  ) {
    return this.request<{ id: string; name: string; slug: string }>(
      '/parent-categories/quick',
      {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: JSON.stringify(data),
      }
    );
  }
}

// Export singleton instance
export const backendClient = new BackendClient();
