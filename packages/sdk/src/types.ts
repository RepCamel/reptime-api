import type {Forum, MovementType, RankingTier} from '@rt/shared/models';

export type {
  Brand,
  Callout,
  CalloutKind,
  Dealer,
  Entry,
  FactoryGuide,
  FactoryProfile,
  Forum,
  GlossaryCategory,
  GlossaryTerm,
  Guide,
  GuideStep,
  Link,
  MovementType,
  Page,
  PageSlug,
  Post,
  PostSummary,
  QualityTier,
  Ranking,
  RankingTier,
  Source,
  Sourced,
  SourceStatus,
  Term,
  TierLevel,
} from '@rt/shared/models';

export type DealerFilters = {
  q?: string;
  forum?: Forum;
  contact?: 'website' | 'whatsapp' | 'email';
};

export type RankingFilters = {
  q?: string;
  brand?: string;
  model?: string;
  factory?: string;
  best?: boolean;
  movement?: MovementType;
  tier?: RankingTier;
};

export type GlossaryFilters = {
  q?: string;
  category?: string;
};

export type PostFilters = {
  page?: number;
  perPage?: number;
  q?: string;
  model?: string;
  factory?: string;
};

export {CALLOUT_KINDS, FORUMS, MOVEMENT_TYPES, PAGE_SLUGS, RANKING_TIERS, TIER_LEVELS} from '@rt/shared/models';
