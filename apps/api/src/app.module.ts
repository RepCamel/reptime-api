import {Module} from '@nestjs/common';
import {DealersModule} from './dealers/dealers.module';
import {RankingsModule} from './rankings/rankings.module';
import {WordPressModule} from './wordpress/wordpress.module';

@Module({
  imports: [WordPressModule, DealersModule, RankingsModule],
})
export class AppModule {}
