import {env} from '../config';
import {TtlCache} from './cache';
import {BadGatewayException, Injectable, Logger} from '@nestjs/common';
import {PAGE_SLUGS, type PageSlug, type Source, type Sourced, type SourceStatus} from '@rt/shared';
import {WordPressError, wpGet, type WpPage} from './wordpress.client';

type ParsedPage = {url: string; modifiedAt: string; data: unknown};

const iso = (gmt: string) => new Date(`${gmt}Z`).toISOString();

@Injectable()
export class WordPressService {
  private log = new Logger(WordPressService.name);
  private onStale = (key: string, err: unknown) => this.log.warn(`Serving stale ${key}: ${err instanceof Error ? err.message : String(err)}`);
  private pages = new TtlCache<ParsedPage>(env.cacheTtlMs, this.onStale);

  async page<T>(slug: PageSlug, parse: (html: string) => T): Promise<Sourced<T>> {
    const hit = await this.guard(() =>
      this.pages.get(slug, async () => {
        const {body} = await wpGet<WpPage[]>('pages', {slug, _fields: 'slug,link,modified_gmt,content'});
        const page = body[0];
        if (!page) throw new WordPressError(`Page "${slug}" no longer exists on the source site`, 404);
        return {url: page.link, modifiedAt: iso(page.modified_gmt), data: parse(page.content.rendered)};
      }),
    );
    const source: Source = {url: hit.value.url, modifiedAt: hit.value.modifiedAt, fetchedAt: hit.fetchedAt.toISOString(), stale: hit.stale};
    return {source, data: hit.value.data as T};
  }

  status(): SourceStatus[] {
    return PAGE_SLUGS.map(slug => {
      const hit = this.pages.peek(slug);
      return {
        slug,
        url: hit?.value.url ?? `${env.sourceUrl}/${slug}/`,
        cached: Boolean(hit),
        modifiedAt: hit?.value.modifiedAt ?? null,
        fetchedAt: hit?.fetchedAt.toISOString() ?? null,
        error: this.pages.error(slug),
      };
    });
  }

  private async guard<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof WordPressError) {
        this.log.error(err.message);
        throw new BadGatewayException(`reptime.help is unavailable: ${err.message}`);
      }
      throw err;
    }
  }
}
