export type GlossaryTerm = {
  slug: string;
  term: string;
  variants: string[];
  definition: string;
  note: string | null;
  category: string;
};

export type GlossaryCategory = {slug: string; name: string; terms: GlossaryTerm[]};
