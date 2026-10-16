export const PAGE_SLUGS = ['td-list', 'who-make-the-best', 'newbie-guide', 'glossary', 'factories'] as const;
export type PageSlug = (typeof PAGE_SLUGS)[number];

export type Source = {
  url: string;
  modifiedAt: string;
  fetchedAt: string;
  stale: boolean;
};

export type Sourced<T> = {source: Source; data: T};

export type SourceStatus = {
  slug: PageSlug;
  url: string;
  cached: boolean;
  modifiedAt: string | null;
  fetchedAt: string | null;
  error: string | null;
};
