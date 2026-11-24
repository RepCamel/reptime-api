import {z} from 'zod';
import {FORUMS} from './dealer';
import {MOVEMENT_TYPES, RANKING_TIERS} from './ranking';

const text = z.string().trim().min(1);
const lowerEnum = <T extends readonly [string, ...string[]]>(values: T) => z.string().trim().toLowerCase().pipe(z.enum(values));

export const DealerQuery = z.object({
  q: text.optional(),
  forum: lowerEnum(FORUMS).optional(),
  contact: z.enum(['website', 'whatsapp', 'email']).optional(),
});
export type DealerQuery = z.infer<typeof DealerQuery>;

export const RankingQuery = z.object({
  q: text.optional(),
  brand: text.optional(),
  model: text.optional(),
  factory: text.optional(),
  movement: lowerEnum(MOVEMENT_TYPES).optional(),
  tier: lowerEnum(RANKING_TIERS).optional(),
  best: z
    .enum(['true', 'false'])
    .transform(v => v === 'true')
    .optional(),
});
export type RankingQuery = z.infer<typeof RankingQuery>;

export const GlossaryQuery = z.object({
  q: text.optional(),
  category: text.optional(),
});
export type GlossaryQuery = z.infer<typeof GlossaryQuery>;

export const PostQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(50).default(10),
  q: text.optional(),
  model: text.optional(),
  factory: text.optional(),
});
export type PostQuery = z.infer<typeof PostQuery>;
