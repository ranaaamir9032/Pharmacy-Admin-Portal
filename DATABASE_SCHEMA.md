# Database Schema Documentation

## Product Database Schema

This document describes the database schema for the Pharmacy Admin Portal product management system.

## Tables Overview

### 1. `products` - Main Product Table
Stores core product information including pricing, inventory, and basic details.

**Key Fields:**
- `id` (String, Primary Key) - Unique product identifier
- `title` (String, Required) - Product name
- `sku` (String, Unique, Optional) - Stock Keeping Unit
- `type` (String, Required) - Product type (e.g., "Digital Product", "Physical Product")
- `description` (Text, Optional) - Product description
- `categories` (String, Optional) - Product category

**Pricing Fields:**
- `price` (Float, Required) - Base price
- `costPrice` (Float, Optional) - Cost price
- `retailPrice` (Float, Required) - Retail price
- `salePrice` (Float, Required) - Sale price

**Inventory Fields:**
- `inventoryTracking` (String, Optional) - Tracking method
- `currentStock` (Int, Optional) - Current stock level
- `lowStock` (Int, Optional) - Low stock threshold
- `productAvailability` (String, Optional) - Availability status

**Product Identifiers:**
- `tradeNumber` (String, Optional)
- `manufacturerNumber` (String, Optional)
- `brand` (String, Optional)
- `upcEan` (String, Optional)

**Shipping Fields:**
- `freeShipping` (Boolean, Default: false)
- `shippingPrice` (Float, Optional)
- `locationBasedShipping` (Boolean, Default: false)

**SEO Fields:**
- `pageTitle` (String, Optional)
- `metaDescription` (Text, Optional)
- `metaKeywords` (String, Optional)
- `productUrl` (String, Optional)

**Delivery Event Fields:**
- `isPurchaseSpecifyDate` (Boolean, Default: false)
- `isLimitDate` (Boolean, Default: false)
- `dateFieldName` (String, Optional)
- `availableDate` (DateTime, Optional)
- `endDate` (DateTime, Optional)

**Timestamps:**
- `createdAt` (DateTime) - Auto-generated
- `updatedAt` (DateTime) - Auto-updated

### 2. `product_images` - Product Images
Stores product images with file metadata.

**Fields:**
- `id` (String, Primary Key)
- `productId` (String, Foreign Key → products.id)
- `url` (String, Required) - Image URL
- `name` (String, Optional) - Original filename
- `size` (Int, Optional) - File size in bytes
- `type` (String, Optional) - MIME type
- `createdAt` (DateTime)

**Relations:**
- Belongs to `Product` (Cascade delete)

### 3. `product_custom_fields` - Custom Fields
Stores custom key-value pairs for products.

**Fields:**
- `id` (String, Primary Key)
- `productId` (String, Foreign Key → products.id)
- `label` (String, Optional) - Field label
- `value` (String, Optional) - Field value
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Relations:**
- Belongs to `Product` (Cascade delete)

### 4. `product_location_shipping` - Location-Based Shipping
Stores shipping charges for specific locations.

**Fields:**
- `id` (String, Primary Key)
- `productId` (String, Foreign Key → products.id)
- `name` (String, Optional) - Location name
- `shippingCharge` (Float, Optional) - Shipping cost
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Relations:**
- Belongs to `Product` (Cascade delete)

### 5. `product_variants` - Product Variants
Stores product variant options (e.g., size, color).

**Fields:**
- `id` (String, Primary Key)
- `productId` (String, Foreign Key → products.id)
- `name` (String, Optional) - Variant name
- `value` (String, Optional) - Variant value
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Relations:**
- Belongs to `Product` (Cascade delete)

### 6. `product_tags` - Product Tags
Stores tags associated with products.

**Fields:**
- `id` (String, Primary Key)
- `productId` (String, Foreign Key → products.id)
- `tag` (String, Required) - Tag name
- `createdAt` (DateTime)

**Relations:**
- Belongs to `Product` (Cascade delete)

**Constraints:**
- Unique constraint on `(productId, tag)` to prevent duplicate tags

### 7. `users` - User Table
Stores user authentication and profile information.

**Fields:**
- `id` (String, Primary Key)
- `email` (String, Unique, Required)
- `name` (String, Optional)
- `password` (String, Optional) - Hashed password
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

## Database Relationships

```
Product (1) ──→ (Many) ProductImage
Product (1) ──→ (Many) ProductCustomField
Product (1) ──→ (Many) ProductLocationShipping
Product (1) ──→ (Many) ProductVariant
Product (1) ──→ (Many) ProductTag
```

All relationships use **Cascade Delete**, meaning when a product is deleted, all related records are automatically deleted.

## API Endpoints

### Products API

**Base URL:** `/api/products`

#### GET `/api/products`
Fetch all products with all relations.

**Response:**
```json
{
  "products": [
    {
      "id": "...",
      "title": "...",
      "images": [...],
      "customFields": [...],
      // ... all fields and relations
    }
  ]
}
```

#### POST `/api/products`
Create a new product.

**Request Body:** `CreateProductInput` (from form schema)

**Response:**
```json
{
  "product": {
    "id": "...",
    // ... created product with all relations
  }
}
```

#### GET `/api/products/[id]`
Fetch a single product by ID.

**Response:**
```json
{
  "product": {
    "id": "...",
    // ... product with all relations
  }
}
```

#### PUT `/api/products/[id]`
Update a product (replaces all relations).

**Request Body:** `CreateProductInput` (from form schema)

**Response:**
```json
{
  "product": {
    "id": "...",
    // ... updated product with all relations
  }
}
```

#### DELETE `/api/products/[id]`
Delete a product and all related records.

**Response:**
```json
{
  "message": "Product deleted successfully"
}
```

## Usage Examples

### Creating a Product

```typescript
import { db } from '@/server/db';

const product = await db.product.create({
  data: {
    title: 'Apple',
    price: 10,
    retailPrice: 15,
    salePrice: 25,
    // ... other fields
    images: {
      create: [
        { url: 'https://example.com/image.jpg' }
      ]
    },
    tags: {
      create: [
        { tag: 'iPhone' },
        { tag: 'mobile' }
      ]
    }
  }
});
```

### Fetching Products

```typescript
const products = await db.product.findMany({
  include: {
    images: true,
    tags: true,
    variants: true,
  }
});
```

## Migration Commands

After setting up your `.env.local` with database URLs:

```bash
# Generate Prisma Client
pnpm db:generate

# Push schema to database (development)
pnpm db:push

# Create and apply migration (production)
pnpm db:migrate

# Open Prisma Studio (database GUI)
pnpm db:studio
```

## Notes

- All string IDs use `cuid()` for generation
- Timestamps are automatically managed
- Cascade deletes ensure data consistency
- The schema supports all form fields from the product creation form
