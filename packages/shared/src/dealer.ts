import {z} from 'zod';

export const FORUMS = ['rwi', 'repgeek', 'rwg'] as const;
export const Forum = z.enum(FORUMS);
export type Forum = (typeof FORUMS)[number];

export type Link = {url: string; label: string};

export type Dealer = {
  slug: string;
  name: string;
  alias: string | null;
  website: Link | null;
  whatsapp: Link | null;
  email: string | null;
  forums: Forum[];
  note: string | null;
};

export const DealerQuery = z.object({
  q: z.string().trim().min(1).optional(),
  forum: z.string().trim().toLowerCase().pipe(Forum).optional(),
  contact: z.enum(['website', 'whatsapp', 'email']).optional(),
});
export type DealerQuery = z.infer<typeof DealerQuery>;
