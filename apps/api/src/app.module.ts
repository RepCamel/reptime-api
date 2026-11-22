import {Module} from '@nestjs/common';
import {GuideModule} from './guide/guide.module';
import {PostsModule} from './posts/posts.module';
import {DealersModule} from './dealers/dealers.module';
import {GlossaryModule} from './glossary/glossary.module';
import {RankingsModule} from './rankings/rankings.module';
import {FactoriesModule} from './factories/factories.module';
import {WordPressModule} from './wordpress/wordpress.module';

@Module({
  imports: [WordPressModule, DealersModule, RankingsModule, GlossaryModule, FactoriesModule, GuideModule, PostsModule],
})
export class AppModule {}
