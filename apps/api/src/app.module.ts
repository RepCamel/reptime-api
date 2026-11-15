import {Module} from '@nestjs/common';
import {DealersModule} from './dealers/dealers.module';
import {GlossaryModule} from './glossary/glossary.module';
import {RankingsModule} from './rankings/rankings.module';
import {FactoriesModule} from './factories/factories.module';
import {WordPressModule} from './wordpress/wordpress.module';

@Module({
  imports: [WordPressModule, DealersModule, RankingsModule, GlossaryModule, FactoriesModule],
})
export class AppModule {}
