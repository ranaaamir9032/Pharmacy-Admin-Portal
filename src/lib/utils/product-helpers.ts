import { CreateProductInput } from '@/validators/create-product.schema';
import { Product } from '@prisma/client';

// Transform Prisma Product to CreateProductInput format (simple product row)
export function productToFormData(
  product: Product & {
    images?: Array<{ url: string }>;
    tags?: Array<{ tag: string }>;
  }
): CreateProductInput {
  return {
    title: product.title,
    categories: product.categories ?? '',
    description: product.description ?? '',
    sku: product.sku ?? '',
    strength: '',
    packSize: '',
    price: product.price,
    costPrice: product.costPrice ?? undefined,
    productStatus: (product.productStatus as CreateProductInput['productStatus']) ?? 'In Stock',
    productImages: product.images?.map((img) => img.url) ?? [],
    tradeNumber: product.tradeNumber ?? '',
    manufacturerNumber: product.manufacturerNumber ?? '',
    brand: product.brand ?? '',
    upcEan: product.upcEan ?? '',
    pageTitle: product.pageTitle ?? '',
    metaDescription: product.metaDescription ?? '',
    metaKeywords: product.metaKeywords ?? '',
    productUrl: product.productUrl ?? '',
    requiresPrescription: false,
    isActive: true,
    usedToRelieve: [],
    expectedEffect: '',
    tags: product.tags?.map((tag) => tag.tag) ?? [],
  };
}
