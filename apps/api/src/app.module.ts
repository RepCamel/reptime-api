import {Module} from '@nestjs/common';
import {WordPressModule} from './wordpress/wordpress.module';

@Module({
  imports: [WordPressModule],
})
export class AppModule {}
