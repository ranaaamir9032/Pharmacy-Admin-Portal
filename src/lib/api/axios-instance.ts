/**
 * Axios Instance Configuration
 * Centralized axios instance with interceptors for authentication and error handling
 */

import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from 'axios';
import { getBackendApiBaseUrl } from '@/lib/api/backend-client';

// Create axios instance for Next.js API routes (relative URLs)
// This is used when calling Next.js API routes which proxy to the backend
const axiosInstance: AxiosInstance = axios.create({
  baseURL: '', // Empty baseURL for relative paths (Next.js API routes)
  timeout: 30000, // 30 seconds
  withCredentials: true, // Send cookies for NextAuth session
  headers: {
    'Content-Type': 'application/json',
  },
});

// Create axios instance for direct backend calls
// Use this when you want to call the backend directly, bypassing Next.js API routes
export const backendAxiosInstance: AxiosInstance = axios.create({
  baseURL: getBackendApiBaseUrl(),
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for Next.js API routes - Add auth token to requests
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // For Next.js API routes, authentication is handled by NextAuth session
    // But we can still add token if available in localStorage
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // Don't set Content-Type for FormData, let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    
    console.log(`[Axios] Making request to: ${config.method?.toUpperCase()} ${config.url}`, {
      baseURL: config.baseURL || 'relative',
      headers: config.headers,
    });
    
    return config;
  },
  (error: AxiosError) => {
    console.error('[Axios] Request error:', error);
    return Promise.reject(error);
  }
);

// Request interceptor for direct backend calls - Add auth token to requests
backendAxiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get token from localStorage (client-side only)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    console.log(`[BackendAxios] Making request to: ${config.method?.toUpperCase()} ${config.url}`, {
      baseURL: config.baseURL,
      headers: config.headers,
    });
    
    return config;
  },
  (error: AxiosError) => {
    console.error('[BackendAxios] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for Next.js API routes - Handle errors globally
const responseInterceptor = (response: AxiosResponse) => {
  console.log(`[Axios] Response received:`, {
    status: response.status,
    url: response.config.url,
    data: response.data,
  });
  return response;
};

const errorInterceptor = (error: AxiosError) => {
  console.error('[Axios] Response error:', {
    message: error.message,
    status: error.response?.status,
    statusText: error.response?.statusText,
    data: error.response?.data,
    url: error.config?.url,
  });

  // Handle specific error cases
  if (error.response) {
    // Server responded with error status
    const status = error.response.status;
    
    if (status === 401) {
      // Unauthorized - clear token and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        // Optionally redirect to login page
        // window.location.href = '/auth/signin';
      }
    }
    
    // Extract error message from response
    const errorData = error.response.data as any;
    let errorMessage = `Request failed with status ${status}`;
    
    if (errorData?.error) {
      if (typeof errorData.error === 'string') {
        errorMessage = errorData.error;
      } else if (errorData.error?.message) {
        errorMessage = errorData.error.message;
      }
    } else if (errorData?.message) {
      errorMessage = errorData.message;
    }
    
    // Create a more detailed error object
    const enhancedError = new Error(errorMessage);
    (enhancedError as any).status = status;
    (enhancedError as any).data = errorData;
    (enhancedError as any).response = error.response;
    
    return Promise.reject(enhancedError);
  } else if (error.request) {
    // Request was made but no response received
    return Promise.reject(new Error('Network error: No response from server'));
  } else {
    // Something else happened
    return Promise.reject(error);
  }
};

axiosInstance.interceptors.response.use(responseInterceptor, errorInterceptor);
backendAxiosInstance.interceptors.response.use(responseInterceptor, errorInterceptor);

export default axiosInstance;
