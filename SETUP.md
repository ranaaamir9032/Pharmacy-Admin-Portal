# Pharmacy Admin Portal - Setup Guide

## Quick Start

1. **Navigate to the project directory:**
   ```bash
   cd "C:/Isomorphic-Latest/isomorphic v7.1.2 - React admin dashboard template/pharmacy-admin-portal"
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Create environment file:**
   Create a `.env.local` file in the root directory with:
   ```env
   NODE_ENV=development
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=pharmacy-admin-secret-key-change-in-production
   ```

4. **Run the development server:**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

- `src/` - Source code
  - `app/` - Next.js app directory with pages and routes
  - `config/` - Configuration files (routes, site config, etc.)
  - `layouts/` - Layout components
  - `shared/` - Shared components and utilities
- `lib/` - Core library components (UI, components, hooks, utils)
- `public/` - Static assets
- `packages/` - Local packages (can be removed if not needed)

## Important Notes

1. **Dependencies**: All dependencies are included in `package.json`. No workspace dependencies needed.

2. **TypeScript Paths**: The `tsconfig.json` is configured to use:
   - `@/*` → `src/*`
   - `@components/*` → `lib/components/*`
   - `@ui/*` → `lib/ui/*`
   - `@hooks/*` → `lib/hooks/*`
   - `@utils/*` → `lib/utils/*`

3. **Tailwind Config**: The Tailwind configuration is standalone and includes all necessary plugins.

4. **Authentication**: The app uses NextAuth. Make sure to configure your authentication providers in `src/app/api/auth/[...nextauth]/auth-options.ts`

## Next Steps

1. Customize the pharmacy-specific features
2. Set up your database connection
3. Configure authentication providers
4. Update the site configuration in `src/config/site.config.tsx`
5. Customize the branding and logo

## Troubleshooting

- If you see import errors, make sure all dependencies are installed
- If TypeScript errors occur, check that the `lib/` directory has all the core components
- For build errors, clear the `.next` directory and rebuild
