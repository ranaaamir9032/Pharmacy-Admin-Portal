# Backend API Integration Guide

## Overview

This application is configured to work with a separate backend API. All database operations are handled by the backend, and the Next.js frontend acts as a client.

## Configuration

### Environment Variables

Add these to your `.env.local` file (optional if backend is on same port):

```env
# Backend API URL (only needed if backend is on different port)
# If backend is on same port as Next.js (3000), leave this unset
NEXT_PUBLIC_BACKEND_URL=http://localhost:3000/api

# Optional: Backend API Key (if required)
BACKEND_API_KEY=your-api-key-here
```

**Note:** If your backend is running on the same port (3000) as Next.js, you don't need to set `NEXT_PUBLIC_BACKEND_URL`. The client will automatically use relative URLs (`/api`).

### Backend API Endpoints Expected

Your backend should implement these endpoints:

#### Authentication

- **POST** `/api/auth/register`
  - Request: `{ name: string, email: string, password: string }`
  - Response: `{ message: string, user: { id, email, name } }`

- **POST** `/api/auth/login`
  - Request: `{ email: string, password: string }`
  - Response: `{ token: string, user: { id, email, name } }`

- **GET** `/api/auth/me`
  - Headers: `Authorization: Bearer <token>`
  - Response: `{ id: string, email: string, name: string }`

#### Products

- **GET** `/api/products`
  - Response: `Array<Product>`

- **GET** `/api/products/:id`
  - Response: `Product`

- **POST** `/api/products`
  - Request: `CreateProductInput`
  - Response: `Product`

- **PUT** `/api/products/:id`
  - Request: `CreateProductInput`
  - Response: `Product`

- **DELETE** `/api/products/:id`
  - Response: `{ message: string }`

## Backend Client

The `BackendClient` class (`src/lib/api/backend-client.ts`) handles all API communication:

```typescript
import { backendClient } from '@/lib/api/backend-client';

// Register user
const result = await backendClient.register({
  name: 'John Doe',
  email: 'john@example.com',
  password: 'password123'
});

// Login
const loginResult = await backendClient.login({
  email: 'john@example.com',
  password: 'password123'
});

// Get products
const products = await backendClient.getProducts();
```

## Authentication Flow

1. User registers → Frontend calls `/api/auth/register` → Backend creates user
2. User logs in → Frontend calls `/api/auth/login` → Backend returns JWT token
3. Token is stored in NextAuth session
4. Subsequent requests include token in `Authorization` header

## Customization

### Update Backend URL

Edit `src/lib/api/backend-client.ts`:

```typescript
const getBackendUrl = () => {
  return process.env.NEXT_PUBLIC_BACKEND_URL || 'http://your-backend-url.com/api';
};
```

### Add More Endpoints

Extend the `BackendClient` class:

```typescript
async getOrders() {
  return this.request<any[]>('/orders');
}

async createOrder(data: any) {
  return this.request<any>('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
```

## Removing Prisma Dependencies

Since you're using a separate backend, you can:

1. **Remove Prisma** (optional):
   ```bash
   pnpm remove prisma @prisma/client
   ```

2. **Remove database files**:
   - `prisma/schema.prisma`
   - `src/server/db.ts`

3. **Update environment variables**:
   - Remove `DATABASE_URL` and `DIRECT_URL` from `.env.local`
   - Keep `NEXT_PUBLIC_BACKEND_URL`

## Testing

1. Start your backend server
2. Update `NEXT_PUBLIC_BACKEND_URL` in `.env.local`
3. Start the Next.js app: `pnpm dev`
4. Test registration and login flows

## Error Handling

The backend client automatically handles:
- Network errors
- HTTP error status codes
- JSON parsing errors

All errors are logged to the console and returned to the caller.
