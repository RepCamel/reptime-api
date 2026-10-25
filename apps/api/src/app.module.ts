import {Module} from '@nestjs/common';
import {DealersModule} from './dealers/dealers.module';
import {WordPressModule} from './wordpress/wordpress.module';

@Module({
  imports: [WordPressModule, DealersModule],
})
export class AppModule {}
