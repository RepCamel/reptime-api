import {same} from '../common/search';
import {parseFactories} from '../parse/factories';
import {Injectable, NotFoundException} from '@nestjs/common';
import {WordPressService} from '../wordpress/wordpress.service';
import type {FactoryGuide, FactoryProfile, Sourced} from '@rt/shared';

@Injectable()
export class FactoriesService {
  constructor(private wp: WordPressService) {}

  guide(): Promise<Sourced<FactoryGuide>> {
    return this.wp.page('factories', parseFactories);
  }

  async get(id: string): Promise<Sourced<FactoryProfile>> {
    const {source, data} = await this.guide();
    const found = data.factories.find(f => f.slug === id || same(f.name, id) || (f.code != null && same(f.code, id)));
    if (!found) throw new NotFoundException(`No factory "${id}"`);
    return {source, data: found};
  }
}
