# Authentication Middleware Documentation

## Overview

The middleware (`src/middleware.ts`) protects routes and handles authentication redirects automatically. It ensures users must sign up/login before accessing the dashboard.

## How It Works

### 1. **Root Path (`/`)**
- **Authenticated users**: Redirected to `/dashboard`
- **Unauthenticated users**: Redirected to `/signup`

### 2. **Authentication Pages (`/signup`, `/signin`)**
- **Authenticated users**: Automatically redirected to `/dashboard` (prevents accessing auth pages when already logged in)
- **Unauthenticated users**: Allowed to access

### 3. **Protected Routes (`/dashboard`, `/profile`, etc.)**
- **Authenticated users**: Allowed to access
- **Unauthenticated users**: Redirected to `/signup`

### 4. **Public Routes**
The following routes are accessible without authentication:
- `/welcome`
- `/coming-soon`
- `/maintenance`
- `/not-found`
- `/access-denied`

### 5. **API Routes**
The following API routes are accessible without authentication:
- `/api/auth/*` (NextAuth routes)
- `/api/auth/register` (Registration endpoint)
- `/api/uploadthing/*` (File uploads)
- `/api/products/*` (Product API - can be restricted later if needed)

## Authentication Flow

```
1. User visits root (/) 
   → Middleware checks authentication
   → If not authenticated → Redirect to /signup
   → If authenticated → Redirect to /dashboard

2. User tries to access /dashboard
   → Middleware checks authentication
   → If not authenticated → Redirect to /signup
   → If authenticated → Allow access

3. User tries to access /signup or /signin
   → Middleware checks authentication
   → If authenticated → Redirect to /dashboard
   → If not authenticated → Allow access

4. After successful registration
   → User is redirected to /signin
   → After successful login → Redirected to /dashboard
```

## Client-Side Protection

Both signup and signin pages also have client-side checks:
- If user is already authenticated, they are automatically redirected to dashboard
- This provides an additional layer of protection and better UX

## Configuration

The middleware uses NextAuth's `withAuth` wrapper which:
- Automatically handles session tokens
- Provides access to authentication state in middleware
- Integrates seamlessly with NextAuth providers

## Matcher Configuration

The middleware only runs on specific paths:
- Excludes static files (`_next/static`, `_next/image`)
- Excludes image files (`.svg`, `.png`, `.jpg`, etc.)
- Excludes `favicon.ico`

This ensures optimal performance by not running middleware on static assets.

## Testing the Middleware

1. **Test unauthenticated access:**
   - Visit `/` → Should redirect to `/signup`
   - Visit `/dashboard` → Should redirect to `/signup`
   - Visit `/signup` → Should show signup page

2. **Test authenticated access:**
   - After logging in, visit `/signup` → Should redirect to `/dashboard`
   - Visit `/dashboard` → Should show dashboard
   - Visit `/` → Should redirect to `/dashboard`

## Notes

- The middleware runs on the Edge Runtime for optimal performance
- All redirects preserve the original URL structure
- The middleware works in both development and production environments
