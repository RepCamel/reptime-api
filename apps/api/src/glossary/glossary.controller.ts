import {ZodQuery} from '@ex-operato/api-kit';
import {GlossaryService} from './glossary.service';
import {Controller, Get, Param} from '@nestjs/common';
import {GlossaryQuery, type GlossaryCategory, type GlossaryTerm, type Sourced} from '@rt/shared';

@Controller('glossary')
export class GlossaryController {
  constructor(private glossary: GlossaryService) {}

  @Get()
  list(@ZodQuery(GlossaryQuery) q: GlossaryQuery): Promise<Sourced<GlossaryCategory[]>> {
    return this.glossary.list(q);
  }

  @Get(':term')
  get(@Param('term') term: string): Promise<Sourced<GlossaryTerm>> {
    return this.glossary.get(term);
  }
}
