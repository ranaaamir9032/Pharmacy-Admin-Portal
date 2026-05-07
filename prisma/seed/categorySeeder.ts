import type { PrismaClient } from '@prisma/client';

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/** Parent → child names (pharmacy storefront style). */
export const PHARMACY_CATEGORY_TREE: Array<{
  name: string;
  slug: string;
  description?: string;
  children: string[];
}> = [
  {
    name: 'Medicines',
    slug: 'medicines',
    description: 'Prescription and OTC medicines',
    children: [
      'Antibiotics',
      'Pain Relief',
      'Cough & Cold',
      'Cardiac Care',
      'Diabetes Care',
      'Digestive Health',
      'Infection',
      'Allergy',
    ],
  },
  {
    name: 'Baby Care',
    slug: 'baby-care',
    description: 'Baby and infant essentials',
    children: [
      'Baby Feeding',
      'Baby Medicines',
      'Baby Skincare',
      'Diapers & Wipes',
    ],
  },
  {
    name: 'Supplements',
    slug: 'supplements',
    description: 'Vitamins, minerals, and supplements',
    children: [
      'Vitamins',
      'Minerals',
      'Protein Supplements',
      'Herbal Supplements',
    ],
  },
  {
    name: 'Personal Care',
    slug: 'personal-care',
    description: 'Personal and daily care',
    children: ['Skincare', 'Hair Care', 'Body Care', 'Oral Care'],
  },
  {
    name: 'Medical Equipment',
    slug: 'medical-equipment',
    description: 'Devices and first aid',
    children: [
      'Thermometers',
      'Blood Pressure Monitors',
      'Mobility Aids',
      'First Aid',
    ],
  },
];

/**
 * Categories that have no children (typical shelf for SKU assignment).
 * Falls back to all categories if none qualify.
 */
export async function getLeafCategories(prisma: PrismaClient) {
  const parentsWithKids = await prisma.category.findMany({
    where: { children: { some: {} } },
    select: { id: true },
  });
  const idsWithChildren = new Set(parentsWithKids.map((p) => p.id));
  const all = await prisma.category.findMany({
    orderBy: [{ parentId: 'asc' }, { name: 'asc' }],
  });
  const leaves = all.filter((c) => !idsWithChildren.has(c.id));
  return leaves.length > 0 ? leaves : all;
}

export async function seedCategories(prisma: PrismaClient) {
  console.log('Seeding category tree (parents + children, idempotent upserts)...');

  for (const parent of PHARMACY_CATEGORY_TREE) {
    const row = await prisma.category.upsert({
      where: { slug: parent.slug },
      create: {
        name: parent.name,
        slug: parent.slug,
        description: parent.description ?? null,
        displayType: 'default',
        parentId: null,
      },
      update: {
        name: parent.name,
        description: parent.description ?? undefined,
        parentId: null,
      },
    });

    for (const childName of parent.children) {
      const childSlug = `${parent.slug}-${slugify(childName)}`;
      await prisma.category.upsert({
        where: { slug: childSlug },
        create: {
          name: childName,
          slug: childSlug,
          description: `${childName} — ${parent.name}`,
          displayType: 'default',
          parentId: row.id,
        },
        update: {
          name: childName,
          parentId: row.id,
          description: `${childName} — ${parent.name}`,
        },
      });
    }
  }

  console.log('Category tree done.');
}
