# Fix Prisma Client Error

## Error
```
Cannot find module '.prisma/client/default'
```

## Solution

This error occurs because Prisma Client hasn't been generated yet. Follow these steps:

### Option 1: Generate Prisma Client (Recommended)

Run this command in your terminal:

```bash
npx prisma generate
```

Or if using pnpm:

```bash
pnpm exec prisma generate
```

Or if the script is set up:

```bash
pnpm db:generate
```

### Option 2: Reinstall Dependencies

If Option 1 doesn't work, try:

```bash
# Remove node_modules and .next
pnpm clean

# Reinstall dependencies (this will also run postinstall script)
pnpm install
```

The `postinstall` script in `package.json` will automatically generate Prisma Client after installation.

### Option 3: Manual Generation

If you're still having issues, try:

1. **Delete `.next` folder:**
   ```bash
   rm -rf .next
   ```

2. **Generate Prisma Client:**
   ```bash
   npx prisma generate
   ```

3. **Restart the dev server:**
   ```bash
   pnpm dev
   ```

## Verify It Works

After generating, you should see:
- A `node_modules/.prisma` folder created
- No more "Cannot find module" errors
- The app should start successfully

## Next Steps

After generating Prisma Client:

1. **Push schema to database:**
   ```bash
   pnpm db:push
   ```

2. **Or create a migration:**
   ```bash
   pnpm db:migrate
   ```

## Troubleshooting

If you still get errors:

1. **Check your `.env.local` file** has `DATABASE_URL` and `DIRECT_URL` set
2. **Verify Prisma schema** exists at `prisma/schema.prisma`
3. **Check Node version** - should be >= 18.15.0
4. **Clear cache:**
   ```bash
   rm -rf .next node_modules/.prisma
   pnpm db:generate
   ```
