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
