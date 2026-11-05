import {matches, same} from '../common/search';
import {parseRankings} from '../parse/rankings';
import {Injectable, NotFoundException} from '@nestjs/common';
import {WordPressService} from '../wordpress/wordpress.service';
import type {Brand, Ranking, RankingQuery, Sourced} from '@rt/shared';

@Injectable()
export class RankingsService {
  constructor(private wp: WordPressService) {}

  all(): Promise<Sourced<Ranking[]>> {
    return this.wp.page('who-make-the-best', parseRankings);
  }

  async list(q: RankingQuery): Promise<Sourced<Ranking[]>> {
    const {source, data} = await this.all();
    return {
      source,
      data: data.filter(
        r =>
          (!q.brand || r.brandSlug === q.brand.toLowerCase() || same(r.brand, q.brand)) &&
          (!q.model || matches(q.model, r.model)) &&
          (!q.factory || (q.best ? r.factories.slice(0, 1) : r.factories).some(f => same(f, q.factory!))) &&
          (!q.movement || r.movementType === q.movement) &&
          (!q.tier || r.tier === q.tier) &&
          matches(q.q, r.brand, r.model, r.reference, r.movement, r.note, ...r.factories),
      ),
    };
  }

  async brands(): Promise<Sourced<Brand[]>> {
    const {source, data} = await this.all();
    const brands = new Map<string, Brand>();
    for (const r of data) {
      const b = brands.get(r.brandSlug) ?? {slug: r.brandSlug, name: r.brand, count: 0};
      b.count++;
      brands.set(r.brandSlug, b);
    }
    return {source, data: [...brands.values()]};
  }

  async get(slug: string): Promise<Sourced<Ranking>> {
    const {source, data} = await this.all();
    const ranking = data.find(r => r.slug === slug);
    if (!ranking) throw new NotFoundException(`No ranking "${slug}"`);
    return {source, data: ranking};
  }
}
