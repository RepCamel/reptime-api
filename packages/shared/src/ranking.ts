export const MOVEMENT_TYPES = ['clone', 'asian', 'miyota', 'quartz', 'other'] as const;
export type MovementType = (typeof MOVEMENT_TYPES)[number];

export const RANKING_TIERS = ['nwbig', 'super', 'standard'] as const;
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
