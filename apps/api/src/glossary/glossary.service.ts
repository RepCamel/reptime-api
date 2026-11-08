import {slugify} from '../parse/html';
import {matches, same} from '../common/search';
import {parseGlossary} from '../parse/glossary';
import {Injectable, NotFoundException} from '@nestjs/common';
import {WordPressService} from '../wordpress/wordpress.service';
import type {GlossaryCategory, GlossaryQuery, GlossaryTerm, Sourced} from '@rt/shared';

@Injectable()
export class GlossaryService {
  constructor(private wp: WordPressService) {}

  private all(): Promise<Sourced<GlossaryCategory[]>> {
    return this.wp.page('glossary', parseGlossary);
  }

  async list(q: GlossaryQuery): Promise<Sourced<GlossaryCategory[]>> {
    const {source, data} = await this.all();
    const categories = data
      .filter(c => !q.category || c.slug === q.category.toLowerCase() || same(c.name, q.category))
      .map(c => ({...c, terms: c.terms.filter(t => matches(q.q, t.term, t.definition, t.note))}))
      .filter(c => c.terms.length > 0);
    return {source, data: categories};
  }

  async get(term: string): Promise<Sourced<GlossaryTerm>> {
    const {source, data} = await this.all();
    const terms = data.flatMap(c => c.terms);
    const key = slugify(term);
    const found = terms.find(t => t.slug === key) ?? terms.find(t => t.variants.some(v => same(v, term) || slugify(v) === key));
    if (!found) throw new NotFoundException(`No glossary term "${term}"`);
    return {source, data: found};
  }
}
