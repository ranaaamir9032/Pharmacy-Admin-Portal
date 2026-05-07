import { CreateProductInput } from '@/validators/create-product.schema';

function collectImageUrls(productImages: CreateProductInput['productImages']): string[] {
  if (!productImages || !Array.isArray(productImages)) return [];
  return productImages.filter((u): u is string => typeof u === 'string' && u.length > 0);
}

/** Maps admin product form values to the backend medicine payload (single product row). */
export function transformFormToMedicinePayload(data: CreateProductInput): Record<string, unknown> {
  const images = collectImageUrls(data.productImages);

  const price =
    data.price !== undefined && data.price !== null && !Number.isNaN(Number(data.price))
      ? Number(data.price)
      : undefined;

  const costPrice =
    data.costPrice !== undefined && data.costPrice !== null && !Number.isNaN(Number(data.costPrice))
      ? Number(data.costPrice)
      : undefined;

  const backendPayload: Record<string, unknown> = {
    title: data.title || '',
    price,
    sku: data.sku?.trim() ? data.sku.trim() : undefined,
    strength: data.strength?.trim() ? data.strength.trim() : undefined,
    pack_size: data.packSize?.trim() ? data.packSize.trim() : undefined,
    cost_price: costPrice,
    category_id: data.categories?.trim() ? data.categories.trim() : undefined,
    brandName: data.brand?.trim() ? data.brand.trim() : undefined,
    requires_prescription:
      data.requiresPrescription !== undefined ? Boolean(data.requiresPrescription) : undefined,
    description: data.description?.trim() ? data.description : undefined,
    is_active: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
    pageTitle: data.pageTitle?.trim() ? data.pageTitle : undefined,
    metaDescription: data.metaDescription?.trim() ? data.metaDescription : undefined,
    metaKeywords: data.metaKeywords?.trim() ? data.metaKeywords : undefined,
    productImages: images.length > 0 ? images : undefined,
    productUrl: data.productUrl?.trim() ? data.productUrl : undefined,
    upcEan: data.upcEan ? String(data.upcEan) : undefined,
    mpn: data.manufacturerNumber ? String(data.manufacturerNumber) : undefined,
    usedToRelieve:
      data.usedToRelieve && Array.isArray(data.usedToRelieve) && data.usedToRelieve.length > 0
        ? data.usedToRelieve
        : undefined,
    expectedEffect: data.expectedEffect?.trim() ? data.expectedEffect : undefined,
    tags: data.tags && Array.isArray(data.tags) && data.tags.length > 0 ? data.tags : undefined,
    status: data.productStatus || undefined,
  };

  Object.keys(backendPayload).forEach((key) => {
    if (backendPayload[key] === undefined) delete backendPayload[key];
  });

  return backendPayload;
}
