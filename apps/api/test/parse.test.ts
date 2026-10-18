import {FORUMS} from '@rt/shared';
import {expect, test, describe} from 'bun:test';
import {parseDealers} from '../src/parse/dealers';

const fixture = async (slug: string): Promise<string> =>
  (await Bun.file(new URL(`./fixtures/${slug}.json`, import.meta.url)).json()).content.rendered;

describe('dealers', async () => {
  const dealers = parseDealers(await fixture('td-list'));

  test('parses every row with a unique slug', () => {
    expect(dealers.length).toBeGreaterThan(20);
    expect(new Set(dealers.map(d => d.slug)).size).toBe(dealers.length);
  });

  test('every dealer has a name and at least one forum', () => {
    for (const d of dealers) {
      expect(d.name.length).toBeGreaterThan(0);
      expect(d.forums.length).toBeGreaterThan(0);
      for (const f of d.forums) expect(FORUMS).toContain(f);
    }
  });

  test('contacts are links, not placeholders', () => {
    for (const d of dealers) {
      if (d.website) expect(d.website.url).toStartWith('http');
      if (d.whatsapp) expect(d.whatsapp.url).toStartWith('https://wa.me/');
      if (d.email) expect(d.email).toContain('@');
      expect(d.note).not.toBe('—');
    }
  });

  test('reads aliases without parentheses', () => {
    const withAlias = dealers.filter(d => d.alias);
    expect(withAlias.length).toBeGreaterThan(0);
    for (const d of withAlias) expect(d.alias).not.toMatch(/[()]/);
  });
});
