import {Global, Module} from '@nestjs/common';
import {WordPressService} from './wordpress.service';
import {SourcesController} from './sources.controller';

@Global()
@Module({controllers: [SourcesController], providers: [WordPressService], exports: [WordPressService]})
export class WordPressModule {}
