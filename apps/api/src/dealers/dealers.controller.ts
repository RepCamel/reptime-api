import {ZodQuery} from '@ex-operato/api-kit';
import {DealersService} from './dealers.service';
import {Controller, Get, Param} from '@nestjs/common';
import {DealerQuery, type Dealer, type Sourced} from '@rt/shared';

@Controller('dealers')
export class DealersController {
  constructor(private dealers: DealersService) {}

  @Get()
  list(@ZodQuery(DealerQuery) q: DealerQuery): Promise<Sourced<Dealer[]>> {
    return this.dealers.list(q);
  }

  @Get(':slug')
  get(@Param('slug') slug: string): Promise<Sourced<Dealer>> {
    return this.dealers.get(slug);
  }
}
