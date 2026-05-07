import type { PrismaClient } from '@prisma/client';
import {
  getLeafCategories,
  seedCategories,
  slugify,
} from './categorySeeder';

/** Minimum medicines per leaf (child) category; seed tops up on re-run. */
export const MIN_MEDICINES_PER_LEAF_CATEGORY = 10;

/** Base product names keyed by category display name (parents + leaves). */
export const CATEGORY_BASE_NAMES: Record<string, string[]> = {
  // Medicines children
  Antibiotics: ['Amoxicillin', 'Azithromycin', 'Cephalexin', 'Doxycycline', 'Metronidazole'],
  'Pain Relief': ['Paracetamol', 'Ibuprofen', 'Diclofenac', 'Aspirin', 'Naproxen'],
  'Cough & Cold': ['Dextromethorphan', 'Guaifenesin', 'Lozenges', 'Nasal Spray', 'Cough Syrup'],
  'Cardiac Care': ['Atorvastatin', 'Amlodipine', 'Bisoprolol', 'Losartan', 'Clopidogrel'],
  'Diabetes Care': ['Metformin', 'Glimepiride', 'Insulin Glargine', 'Sitagliptin', 'Empagliflozin'],
  'Digestive Health': ['Omeprazole', 'Lactulose', 'Domperidone', 'Simethicone', 'Probiotic'],
  Infection: ['Antiseptic Cream', 'Antifungal', 'Topical Antibiotic', 'Wound Wash', 'Bandage Pack'],
  Allergy: ['Cetirizine', 'Loratadine', 'Fexofenadine', 'Chlorpheniramine', 'Montelukast'],
  // Baby Care
  'Baby Feeding': ['Bottle Set', 'Formula Stage 1', 'Bibs', 'Steriliser Tablets', 'Feeding Spoon'],
  'Baby Medicines': ['Infant Paracetamol', 'Colic Drops', 'Vitamin D Drops', 'ORS', 'Nasal Drops'],
  'Baby Skincare': ['Baby Lotion', 'Nappy Cream', 'Shampoo', 'Sunscreen Baby', 'Massage Oil'],
  'Diapers & Wipes': ['Newborn Diapers', 'Training Pants', 'Sensitive Wipes', 'Changing Mat', 'Diaper Bag'],
  // Supplements
  Vitamins: ['Vitamin C', 'Vitamin D', 'Vitamin B12', 'Multivitamin', 'Folic Acid'],
  Minerals: ['Zinc', 'Iron', 'Calcium', 'Magnesium', 'Electrolyte Mix'],
  'Protein Supplements': ['Whey Protein', 'Plant Protein', 'BCAA', 'Collagen', 'Meal Shake'],
  'Herbal Supplements': ['Ginseng', 'Turmeric', 'Ashwagandha', 'Milk Thistle', 'Echinacea'],
  // Personal Care
  Skincare: ['Moisturiser', 'Cleanser', 'Sunscreen SPF50', 'Serum', 'Face Mask'],
  'Hair Care': ['Shampoo', 'Conditioner', 'Hair Oil', 'Anti-Dandruff', 'Dry Shampoo'],
  'Body Care': ['Body Wash', 'Deodorant', 'Hand Cream', 'Body Lotion', 'Shower Gel'],
  'Oral Care': ['Toothpaste', 'Mouthwash', 'Floss', 'Electric Brush Heads', 'Teething Gel'],
  // Medical Equipment
  Thermometers: ['Digital Thermometer', 'Ear Thermometer', 'Forehead Strip', 'Probe Covers', 'Storage Case'],
  'Blood Pressure Monitors': ['Upper Arm Monitor', 'Wrist Monitor', 'Replacement Cuff', 'Adapter', 'Logbook'],
  'Mobility Aids': ['Walking Stick', 'Grab Rail', 'Shower Chair', 'Reacher Tool', 'Sock Aid'],
  'First Aid': ['Plaster Box', 'Antiseptic', 'Gauze Pack', 'Triangular Bandage', 'Ice Pack'],
  // Parent buckets (only used if a parent has no children in DB)
  Medicines: ['Generic Medicine', 'OTC Pack', 'Pharmacy Line'],
  'Baby Care': ['Baby Essentials', 'Care Kit'],
  Supplements: ['Daily Supplement', 'Wellness Pack'],
  'Personal Care': ['Care Bundle', 'Daily Essentials'],
  'Medical Equipment': ['Home Kit', 'Device Accessory'],
};

/** ordinal: 1-based slot within the category (stable slug/sku per slot). */
function generateMedicine(
  categoryName: string,
  categorySlug: string,
  categoryId: string,
  ordinal: number
) {
  const baseNames = CATEGORY_BASE_NAMES[categoryName] ?? ['Generic Medicine'];
  const baseName = baseNames[(ordinal - 1) % baseNames.length];
  const title = `${baseName} ${ordinal}`;
  const price = Number((Math.random() * 20 + 5).toFixed(2));
  const costPrice = Number((Math.random() * Math.min(price * 0.6, 10) + 1).toFixed(2));
  const medSlug = `${slugify(categorySlug)}-medicine-${ordinal}`;
  const skuPrefix = categorySlug.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'MED';
  const sku = `${skuPrefix}-${String(ordinal).padStart(3, '0')}`;

  return {
    title,
    slug: medSlug,
    description: `Used for ${categoryName.toLowerCase()}-related care. Seed item ${ordinal}.`,
    pageTitle: `${title} | Pharmacy`,
    metaKeywords: `${categoryName}, pharmacy, OTC`,
    metaDescription: `Buy ${title} online. ${categoryName} care — seed catalog item.`,
    productUrl: `/medicines/${medSlug}`,
    brandName: 'Generic Pharma',
    productType: 'medicine',
    price,
    costPrice,
    salePrice: price,
    sku,
    mpn: `${sku}-MPN`,
    upcEan: `890${sku.replace(/\D/g, '').padStart(9, '0').slice(0, 9)}`.slice(0, 13),
    strength: `${Math.floor(Math.random() * 400 + 50)}mg`,
    packSize: `${Math.floor(Math.random() * 40 + 10)} tablets`,
    usedToRelieve: [categoryName, 'General relief'],
    expectedEffect: `Typical supportive effect for ${categoryName.toLowerCase()} symptoms (seed).`,
    tags: ['seed', categoryName],
    isActive: true,
    requiresPrescription: false,
    status: 'active',
    availabilityStatus: 'in_stock',
    categoryId,
  };
}

export async function seedMedicines(prisma: PrismaClient) {
  console.log(
    `Seeding medicines (each leaf category gets at least ${MIN_MEDICINES_PER_LEAF_CATEGORY}; topping up if needed)...`
  );

  let categories = await getLeafCategories(prisma);
  if (categories.length === 0) {
    await seedCategories(prisma);
    categories = await getLeafCategories(prisma);
  }

  let inserted = 0;

  for (const category of categories) {
    const existing = await prisma.medicine.count({
      where: { categoryId: category.id },
    });

    if (existing >= MIN_MEDICINES_PER_LEAF_CATEGORY) {
      console.log(
        `Category: ${category.name} — already ${existing} medicines (>= ${MIN_MEDICINES_PER_LEAF_CATEGORY}), skip`
      );
      continue;
    }

    const batch = [];
    for (let o = existing + 1; o <= MIN_MEDICINES_PER_LEAF_CATEGORY; o++) {
      batch.push(generateMedicine(category.name, category.slug, category.id, o));
    }

    console.log(
      `Category: ${category.name} (${category.slug}) — adding ${batch.length} (had ${existing})`
    );

    const result = await prisma.medicine.createMany({
      data: batch,
      skipDuplicates: true,
    });
    inserted += result.count;
  }

  console.log(`Done. Inserted ${inserted} new medicine row(s) (skipped duplicates on re-run).`);
}
