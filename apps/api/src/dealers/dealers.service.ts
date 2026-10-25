import {matches} from '../common/search';
import {parseDealers} from '../parse/dealers';
import {Injectable, NotFoundException} from '@nestjs/common';
import type {Dealer, DealerQuery, Sourced} from '@rt/shared';
import {WordPressService} from '../wordpress/wordpress.service';

@Injectable()
export class DealersService {
  constructor(private wp: WordPressService) {}

  all(): Promise<Sourced<Dealer[]>> {
    return this.wp.page('td-list', parseDealers);
  }

  async list(q: DealerQuery): Promise<Sourced<Dealer[]>> {
    const {source, data} = await this.all();
    return {
      source,
      data: data.filter(
        d =>
          (!q.forum || d.forums.includes(q.forum)) &&
          (!q.contact || d[q.contact] != null) &&
          matches(q.q, d.name, d.alias, d.website?.label, d.email, d.note),
      ),
    };
  }

  async get(slug: string): Promise<Sourced<Dealer>> {
    const {source, data} = await this.all();
    const dealer = data.find(d => d.slug === slug);
    if (!dealer) throw new NotFoundException(`No dealer "${slug}"`);
    return {source, data: dealer};
  }
}
