import { CreateProductInput } from '@/validators/create-product.schema';

function firstVariant(medicine: any) {
  const list = medicine?.productVariants || medicine?.variants;
  return Array.isArray(list) && list.length > 0 ? list[0] : null;
}

// Transform backend medicine data to CreateProductInput format for the form
export function medicineToFormData(medicine: any): CreateProductInput {
  const v = firstVariant(medicine);

  let categoryId = '';
  if (medicine.category) {
    categoryId = medicine.category.id || medicine.category._id || '';
  } else if (medicine.category_id || medicine.categoryId) {
    categoryId = medicine.category_id || medicine.categoryId || '';
  } else if (medicine.categories) {
    categoryId = typeof medicine.categories === 'string' ? medicine.categories : '';
  }

  const brand =
    medicine.brandName || medicine.brand_name || medicine.brand || '';

  const priceRaw =
    medicine.price !== undefined && medicine.price !== null
      ? medicine.price
      : v?.price;
  const costRaw =
    medicine.costPrice !== undefined && medicine.costPrice !== null
      ? medicine.costPrice
      : medicine.cost_price !== undefined && medicine.cost_price !== null
        ? medicine.cost_price
        : v?.costPrice ?? v?.cost_price;

  return {
    title: medicine.title || medicine.name || '',
    categories: categoryId,
    brand,
    requiresPrescription:
      medicine.requiresPrescription || medicine.requires_prescription || false,
    description: medicine.description || '',
    isActive:
      medicine.isActive !== undefined
        ? medicine.isActive
        : medicine.is_active !== undefined
          ? medicine.is_active
          : true,
    pageTitle: medicine.pageTitle || medicine.seo_title || '',
    metaDescription: medicine.metaDescription || medicine.seo_description || '',
    metaKeywords: medicine.metaKeywords || medicine.seo_keywords || '',
    productImages: Array.isArray(medicine.productImages)
      ? medicine.productImages
      : Array.isArray(medicine.images)
        ? medicine.images
        : [],
    productUrl: medicine.productUrl || '',
    sku: medicine.sku ?? v?.sku ?? '',
    strength: medicine.strength ?? v?.strength ?? '',
    packSize: medicine.pack_size ?? medicine.packSize ?? v?.pack_size ?? v?.packSize ?? '',
    price:
      priceRaw !== undefined && priceRaw !== null && priceRaw !== ''
        ? Number(priceRaw)
        : undefined,
    costPrice:
      costRaw !== undefined && costRaw !== null && costRaw !== ''
        ? Number(costRaw)
        : undefined,
    upcEan:
      medicine.upcEan || medicine.upc_ean
        ? String(medicine.upcEan || medicine.upc_ean)
        : undefined,
    manufacturerNumber:
      medicine.mpn || medicine.manufacturerNumber
        ? String(medicine.mpn || medicine.manufacturerNumber)
        : undefined,
    usedToRelieve: Array.isArray(medicine.usedToRelieve)
      ? medicine.usedToRelieve
      : Array.isArray(medicine.used_to_relieve)
        ? medicine.used_to_relieve
        : [],
    expectedEffect: medicine.expectedEffect || medicine.expected_effect || '',
    tags: Array.isArray(medicine.tags) ? medicine.tags : [],
    productStatus:
      medicine.productStatus ||
      medicine.status ||
      'In Stock',
  };
}
