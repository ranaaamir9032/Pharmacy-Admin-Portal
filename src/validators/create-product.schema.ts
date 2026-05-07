import { z } from 'zod';
import { messages } from '@/config/messages';

const optionalNumber = (min: number, minMessage?: string) =>
  z.preprocess((val) => {
    if (val === '' || val === null || val === undefined) return undefined;
    const n = Number(val);
    return Number.isFinite(n) ? n : undefined;
  }, z.number().min(min, { message: minMessage ?? 'Invalid number' }).optional());

export const productFormSchema = z.object({
  title: z.string().min(1, { message: messages.productNameIsRequired }),
  categories: z.string().optional(),
  brand: z.string().optional(),
  requiresPrescription: z.boolean().optional().default(false),
  description: z.string().optional(),

  productImages: z.array(z.string()).optional(),

  tradeNumber: z.number().or(z.string()).optional(),
  manufacturerNumber: z.number().or(z.string()).optional(),
  upcEan: z.number().or(z.string()).optional(),

  pageTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  metaKeywords: z.string().optional(),
  productUrl: z.string().optional(),

  sku: z.string().optional(),
  strength: z.string().optional(),
  packSize: z.string().optional(),
  price: optionalNumber(0.01, messages.priceIsRequired),
  costPrice: optionalNumber(0),

  isActive: z.boolean().optional().default(true),

  productStatus: z.enum(['In Stock', 'Out Of Stock', 'PreOrder', 'New Arrival']).optional(),

  usedToRelieve: z.array(z.string()).optional(),
  expectedEffect: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export type CreateProductInput = z.infer<typeof productFormSchema>;
