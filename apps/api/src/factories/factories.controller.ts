import {FactoriesService} from './factories.service';
import {Controller, Get, Param} from '@nestjs/common';
import type {FactoryGuide, FactoryProfile, Sourced} from '@rt/shared';

@Controller('factories')
export class FactoriesController {
  constructor(private factories: FactoriesService) {}

  @Get()
  guide(): Promise<Sourced<FactoryGuide>> {
    return this.factories.guide();
  }

  @Get(':id')
  get(@Param('id') id: string): Promise<Sourced<FactoryProfile>> {
    return this.factories.get(id);
  }
}
