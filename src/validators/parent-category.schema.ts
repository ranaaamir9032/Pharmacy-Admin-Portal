import { z } from 'zod';
import { messages } from '@/config/messages';

export const parentCategoryFormSchema = z.object({
  name: z.string().min(1, { message: messages.nameIsRequired }),
  slug: z.string().optional(),
});

export type ParentCategoryFormInput = z.infer<typeof parentCategoryFormSchema>;
