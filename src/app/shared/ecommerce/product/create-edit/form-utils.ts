import { CreateProductInput } from '@/validators/create-product.schema';

export const customFields = [
  {
    label: '',
    value: '',
  },
];
export const locationShipping = [
  {
    name: '',
    shippingCharge: '',
  },
];
export function defaultValues(product?: CreateProductInput) {
  return {
    title: product?.title ?? '',
    categories: product?.categories ?? '',
    brand: product?.brand ?? '',
    requiresPrescription: product?.requiresPrescription ?? false,
    description: product?.description ?? '',
    productImages: product?.productImages ?? [],
    tradeNumber: product?.tradeNumber ?? '',
    manufacturerNumber: product?.manufacturerNumber ?? '',
    upcEan: product?.upcEan ?? '',
    pageTitle: product?.pageTitle ?? '',
    metaDescription: product?.metaDescription ?? '',
    metaKeywords: product?.metaKeywords ?? '',
    productUrl: product?.productUrl ?? '',
    sku: product?.sku ?? '',
    strength: product?.strength ?? '',
    packSize: product?.packSize ?? '',
    price: product?.price,
    costPrice: product?.costPrice,
    isActive: product?.isActive ?? true,
    productStatus: product?.productStatus ?? 'In Stock',
    usedToRelieve: product?.usedToRelieve ?? [],
    expectedEffect: product?.expectedEffect ?? '',
    tags: product?.tags ?? [],
  };
}

export const productData = {
  title: 'Apple',
  description: 'Fresh Express Iceberg Garden Salad Blend',
  sku: 'SKU-28935',
  type: 'Digital Product',
  categories: 'Grocery',
  price: 10,
  costPrice: 20,
  retailPrice: 15,
  salePrice: 25,
  productImages: undefined,
  productStatus: 'In Stock',
  tradeNumber: '12345',
  manufacturerNumber: '154',
  brand: 'Foska',
  upcEan: 'Ean',
  customFields: [
    {
      label: 'Color',
      value: 'Red',
    },
  ],
  freeShipping: false,
  shippingPrice: 45,
  locationBasedShipping: true,
  locationShipping: [
    {
      name: 'USA',
      shippingCharge: '150',
    },
  ],
  pageTitle: 'apple',
  metaDescription: 'apple',
  metaKeywords: 'grocery, foods',
  productUrl: 'http://localhost:3000/',
  isPurchaseSpecifyDate: true,
  isLimitDate: true,
  dateFieldName: 'Date Field',
  strength: '',
  packSize: '',
  sku: 'SKU-28935',
  price: 10,
  costPrice: 8,
  tags: ['iPhone', 'mobile'],
};

export const menuItems = [
  {
    label: 'Summary',
    value: 'summary',
  },
  {
    label: 'Images & Gallery',
    value: 'images_gallery',
  },
  {
    label: 'Pricing & Inventory',
    value: 'pricing_inventory',
  },
  {
    label: 'Product Identifiers & Custom Fields',
    value: 'product_identifiers',
  },
  {
    label: 'Shipping & Availability',
    value: 'shipping_availability',
  },
  {
    label: 'SEO',
    value: 'seo',
  },
  {
    label: 'Variant Options',
    value: 'variant_options',
  },
];

// Category option
export const categoryOption = [
  {
    value: 'fruits',
    label: 'Fruits',
  },
  {
    value: 'grocery',
    label: 'Grocery',
  },
  {
    value: 'meat',
    label: 'Meat',
  },
  {
    value: 'cat food',
    label: 'Cat Food',
  },
];

// Dosage Form option
export const dosageFormOption = [
  {
    value: 'tablet',
    label: 'Tablet',
  },
  {
    value: 'syrup',
    label: 'Syrup',
  },
  {
    value: 'injection',
    label: 'Injection',
  },
  {
    value: 'capsule',
    label: 'Capsule',
  },
  {
    value: 'drops',
    label: 'Drops',
  },
  {
    value: 'cream',
    label: 'Cream',
  },
  {
    value: 'ointment',
    label: 'Ointment',
  },
  {
    value: 'powder',
    label: 'Powder',
  },
  {
    value: 'other',
    label: 'Other',
  },
];
