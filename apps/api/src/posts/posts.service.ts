import {parse} from 'node-html-parser';
import {Injectable} from '@nestjs/common';
import {clean, text} from '../parse/html';
import type {WpPost, WpTerm} from '../wordpress/wordpress.client';
import type {Page, Post, PostQuery, PostSummary, Term} from '@rt/shared';
import {WordPressService, type Taxonomy} from '../wordpress/wordpress.service';

const iso = (gmt: string) => new Date(`${gmt}Z`).toISOString();
const html = (s: string) => text(parse(s));

@Injectable()
export class PostsService {
  constructor(private wp: WordPressService) {}

  terms(taxonomy: Taxonomy): Promise<Term[]> {
    return this.wp.taxonomy(taxonomy);
  }

  async list(q: PostQuery): Promise<Page<PostSummary>> {
    const empty = {items: [], page: q.page, perPage: q.perPage, total: 0, totalPages: 0};
    const [models, factories] = await Promise.all([this.terms('watch_model'), this.terms('watch_factory')]);
    const model = q.model ? find(models, q.model) : undefined;
    const factory = q.factory ? find(factories, q.factory) : undefined;
    if ((q.model && !model) || (q.factory && !factory)) return empty;
    const res = await this.wp.postList({
      page: q.page,
      per_page: q.perPage,
      search: q.q,
      watch_model: model?.id,
      watch_factory: factory?.id,
      _fields: 'id,slug,link,date_gmt,modified_gmt,title,excerpt,watch_model,watch_factory',
    });
    return {...empty, items: res.items.map(p => summary(p, models, factories)), total: res.total, totalPages: res.totalPages};
  }

  async get(slug: string): Promise<Post> {
    const [post, models, factories] = await Promise.all([this.wp.post(slug), this.terms('watch_model'), this.terms('watch_factory')]);
    return {...summary(post, models, factories), html: post.content.rendered.trim()};
  }
}

function find(terms: WpTerm[], id: string): WpTerm | undefined {
  const key = id.toLowerCase();
  return terms.find(t => t.slug === key || t.name.toLowerCase() === key);
}

function pick(terms: WpTerm[], ids: number[] | undefined): Term[] {
  return (ids ?? []).map(id => terms.find(t => t.id === id)).filter((t): t is WpTerm => t !== undefined);
}

function summary(p: WpPost, models: WpTerm[], factories: WpTerm[]): PostSummary {
  return {
    id: p.id,
    slug: p.slug,
    url: p.link,
    title: html(p.title.rendered),
    excerpt: clean(html(p.excerpt.rendered).replace(/\[…\]$/, '…')),
    publishedAt: iso(p.date_gmt),
    modifiedAt: iso(p.modified_gmt),
    models: pick(models, p.watch_model),
    factories: pick(factories, p.watch_factory),
  };
}
