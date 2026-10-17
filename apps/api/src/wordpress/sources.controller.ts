import type {SourceStatus} from '@rt/shared';
import {Controller, Get} from '@nestjs/common';
import {WordPressService} from './wordpress.service';

@Controller('sources')
export class SourcesController {
  constructor(private wp: WordPressService) {}

  @Get()
  list(): SourceStatus[] {
    return this.wp.status();
  }
}
