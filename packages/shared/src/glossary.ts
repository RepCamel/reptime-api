import {z} from 'zod';

export type GlossaryTerm = {
  slug: string;
  term: string;
  variants: string[];
  definition: string;
  note: string | null;
  category: string;
};

export type GlossaryCategory = {slug: string; name: string; terms: GlossaryTerm[]};

export const GlossaryQuery = z.object({
  q: z.string().trim().min(1).optional(),
  category: z.string().trim().min(1).optional(),
});
export type GlossaryQuery = z.infer<typeof GlossaryQuery>;
