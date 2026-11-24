export const FORUMS = ['rwi', 'repgeek', 'rwg'] as const;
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
