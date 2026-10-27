import {z} from 'zod';

export const MOVEMENT_TYPES = ['clone', 'asian', 'miyota', 'quartz', 'other'] as const;
export const MovementType = z.enum(MOVEMENT_TYPES);
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const RANKING_TIERS = ['nwbig', 'super', 'standard'] as const;
export const RankingTier = z.enum(RANKING_TIERS);
export type RankingTier = (typeof RANKING_TIERS)[number];

export type Ranking = {
  slug: string;
  brand: string;
  brandSlug: string;
  model: string;
  reference: string;
  movement: string;
  movementType: MovementType;
  factories: string[];
  tier: RankingTier;
  note: string | null;
};

export type Brand = {slug: string; name: string; count: number};

export const RankingQuery = z.object({
  q: z.string().trim().min(1).optional(),
  brand: z.string().trim().min(1).optional(),
  model: z.string().trim().min(1).optional(),
  factory: z.string().trim().min(1).optional(),
  movement: z.string().trim().toLowerCase().pipe(MovementType).optional(),
  tier: z.string().trim().toLowerCase().pipe(RankingTier).optional(),
  best: z
    .enum(['true', 'false'])
    .transform(v => v === 'true')
    .optional(),
});
export type RankingQuery = z.infer<typeof RankingQuery>;
