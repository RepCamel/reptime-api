import type {GlossaryCategory} from '@rt/shared';
import {load, must, slugify, text, textOrNull, uniqueSlugs} from './html';

export function parseGlossary(html: string): GlossaryCategory[] {
  const cards = must(
    load(html)
      .querySelectorAll('.rt-card')
      .filter(c => c.querySelector('.rt-cl')),
    'glossary categories',
  );
  const categories = cards.map(card => {
    const name = text(card.querySelector('.rt-cl'));
    const slug = slugify(name);
    const terms = card.querySelectorAll('.rt-tm').map(tm => {
      const term = text(tm.querySelector('.rt-tw'));
      const def = must(tm.querySelector('.rt-td'), `definition for ${term}`);
      const note = textOrNull(def.querySelector('.nt'));
      def.querySelectorAll('.nt').forEach(n => n.remove());
      return {
        term,
        variants: term
          .split('/')
          .map(v => v.trim())
          .filter(Boolean),
        definition: text(def),
        note,
        category: slug,
      };
    });
    return {slug, name, terms: uniqueSlugs(terms, t => t.term).map(({slug, ...t}) => ({slug, ...t}))};
  });
  return categories;
}
