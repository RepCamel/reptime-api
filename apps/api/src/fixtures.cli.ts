import {PAGE_SLUGS} from '@rt/shared';
import {wpGet, type WpPage} from './wordpress/wordpress.client';

const dir = new URL('../test/fixtures/', import.meta.url);

for (const slug of PAGE_SLUGS) {
  const {body} = await wpGet<WpPage[]>('pages', {slug, _fields: 'id,slug,modified_gmt,content'});
  if (!body[0]) throw new Error(`Page "${slug}" not found`);
  await Bun.write(new URL(`${slug}.json`, dir), JSON.stringify(body[0]));
  console.log(`${slug} (modified ${body[0].modified_gmt})`);
}
