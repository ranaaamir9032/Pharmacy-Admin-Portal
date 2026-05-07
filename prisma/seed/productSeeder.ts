import type { PrismaClient } from '@prisma/client';
import { getLeafCategories, seedCategories, slugify } from './categorySeeder';
import {
  CATEGORY_BASE_NAMES,
  MIN_MEDICINES_PER_LEAF_CATEGORY,
} from './medicineSeeder';

const MIN_PRODUCTS_PER_LEAF_CATEGORY = MIN_MEDICINES_PER_LEAF_CATEGORY;

/** ordinal: 1-based slot within the category (stable sku per slot). */
function generateProduct(
  categoryName: string,
  categorySlug: string,
  categoryId: string,
  ordinal: number
) {
  const baseNames = CATEGORY_BASE_NAMES[categoryName] ?? ['Product'];
  const baseName = baseNames[(ordinal - 1) % baseNames.length];
  const title = `${baseName} — ${categoryName} #${ordinal}`;
  const price = Number((Math.random() * 25 + 4).toFixed(2));
  const costPrice = Number((Math.random() * Math.min(price * 0.55, 12) + 1).toFixed(2));
  const slugPart = slugify(categorySlug).replace(/-/g, '').toUpperCase().slice(0, 6) || 'PRD';
  const sku = `PRD-${slugPart}-${String(ordinal).padStart(3, '0')}`;

  return {
    title,
    sku,
    type: 'Pharmacy',
    description: `Sample catalog product for ${categoryName} (seed).`,
    categories: categoryId,
    price,
    costPrice,
    retailPrice: price,
    salePrice: price,
    productStatus: 'In Stock' as const,
    brand: 'Generic Pharma',
  };
}

export async function seedProducts(prisma: PrismaClient) {
  console.log(
    `Seeding products (each leaf category gets at least ${MIN_PRODUCTS_PER_LEAF_CATEGORY}; topping up if needed)...`
  );

  let categories = await getLeafCategories(prisma);
  if (categories.length === 0) {
    await seedCategories(prisma);
    categories = await getLeafCategories(prisma);
  }

  let inserted = 0;

  for (const category of categories) {
    const existing = await prisma.product.count({
      where: { categories: category.id },
    });

    if (existing >= MIN_PRODUCTS_PER_LEAF_CATEGORY) {
      console.log(
        `Products for ${category.name} — already ${existing} (>= ${MIN_PRODUCTS_PER_LEAF_CATEGORY}), skip`
      );
      continue;
    }

    const batch = [];
    for (let o = existing + 1; o <= MIN_PRODUCTS_PER_LEAF_CATEGORY; o++) {
      batch.push(generateProduct(category.name, category.slug, category.id, o));
    }

    console.log(
      `Products for ${category.name} — adding ${batch.length} (had ${existing})`
    );

    const result = await prisma.product.createMany({
      data: batch,
      skipDuplicates: true,
    });
    inserted += result.count;
  }

  console.log(`Done. Inserted ${inserted} new product row(s) (skipped duplicates on re-run).`);
}
