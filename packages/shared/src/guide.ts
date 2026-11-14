export const CALLOUT_KINDS = ['info', 'warning', 'danger', 'success'] as const;
export type CalloutKind = (typeof CALLOUT_KINDS)[number];

export type Callout = {kind: CalloutKind; title: string; text: string};

export type Entry = {title: string; description: string};

export type GuideStep = {
  step: number;
  title: string;
  text: string;
  html: string;
  tips: string[];
  callouts: Callout[];
};

export type Guide = {title: string; intro: string; steps: GuideStep[]};

export const TIER_LEVELS = ['high', 'mid', 'bottom'] as const;
export type TierLevel = (typeof TIER_LEVELS)[number];

export type QualityTier = {level: TierLevel; label: string; title: string; description: string; priceRange: string | null};

export type FactoryProfile = {slug: string; name: string; code: string | null; specialties: string[]; raided: boolean};

export type FactoryGuide = {
  tiers: QualityTier[];
  factories: FactoryProfile[];
  communityGuides: Entry[];
  materials: Entry[];
  movements: Entry[];
  callouts: Callout[];
};
