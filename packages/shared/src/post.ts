import {z} from 'zod';

export type Term = {id: number; slug: string; name: string};

export type PostSummary = {
  id: number;
  slug: string;
  url: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  modifiedAt: string;
  models: Term[];
  factories: Term[];
};

export type Post = PostSummary & {html: string};

export type Page<T> = {items: T[]; page: number; perPage: number; total: number; totalPages: number};

export const PostQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  q: z.string().trim().min(1).optional(),
  model: z.string().trim().min(1).optional(),
  factory: z.string().trim().min(1).optional(),
});
export type PostQuery = z.infer<typeof PostQuery>;
