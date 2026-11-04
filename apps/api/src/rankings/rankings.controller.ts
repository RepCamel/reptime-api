import {ZodQuery} from '@ex-operato/api-kit';
import {RankingsService} from './rankings.service';
import {Controller, Get, Param} from '@nestjs/common';
import {RankingQuery, type Ranking, type Sourced} from '@rt/shared';

@Controller('rankings')
export class RankingsController {
  constructor(private rankings: RankingsService) {}

  @Get()
  list(@ZodQuery(RankingQuery) q: RankingQuery): Promise<Sourced<Ranking[]>> {
    return this.rankings.list(q);
  }

  @Get(':slug')
  get(@Param('slug') slug: string): Promise<Sourced<Ranking>> {
    return this.rankings.get(slug);
  }
}
