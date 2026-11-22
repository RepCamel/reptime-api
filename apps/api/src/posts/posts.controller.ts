import {PostsService} from './posts.service';
import {ZodQuery} from '@ex-operato/api-kit';
import {Controller, Get, Param} from '@nestjs/common';
import {PostQuery, type Page, type Post, type PostSummary, type Term} from '@rt/shared';

@Controller()
export class PostsController {
  constructor(private posts: PostsService) {}

  @Get('posts')
  list(@ZodQuery(PostQuery) q: PostQuery): Promise<Page<PostSummary>> {
    return this.posts.list(q);
  }

  @Get('posts/:slug')
  get(@Param('slug') slug: string): Promise<Post> {
    return this.posts.get(slug);
  }

  @Get('terms/models')
  models(): Promise<Term[]> {
    return this.posts.terms('watch_model');
  }

  @Get('terms/factories')
  factories(): Promise<Term[]> {
    return this.posts.terms('watch_factory');
  }
}
