import {parseGuide} from '../parse/guide';
import type {Guide, GuideStep, Sourced} from '@rt/shared';
import {WordPressService} from '../wordpress/wordpress.service';
import {Controller, Get, NotFoundException, Param, ParseIntPipe} from '@nestjs/common';

@Controller('guide')
export class GuideController {
  constructor(private wp: WordPressService) {}

  @Get()
  guide(): Promise<Sourced<Guide>> {
    return this.wp.page('newbie-guide', parseGuide);
  }

  @Get('steps/:step')
  async step(@Param('step', ParseIntPipe) n: number): Promise<Sourced<GuideStep>> {
    const {source, data} = await this.guide();
    const step = data.steps.find(s => s.step === n);
    if (!step) throw new NotFoundException(`No step ${n}`);
    return {source, data: step};
  }
}
