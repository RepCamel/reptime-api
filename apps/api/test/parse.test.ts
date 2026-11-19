import {parseGuide} from '../src/parse/guide';
import {expect, test, describe} from 'bun:test';
import {parseDealers} from '../src/parse/dealers';
import {parseRankings} from '../src/parse/rankings';
import {parseGlossary} from '../src/parse/glossary';
import {parseFactories} from '../src/parse/factories';
import {MOVEMENT_TYPES, RANKING_TIERS, FORUMS} from '@rt/shared';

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

describe('rankings', async () => {
  const rankings = parseRankings(await fixture('who-make-the-best'));

  test('parses the full data array with unique slugs', () => {
    expect(rankings.length).toBeGreaterThan(200);
    expect(new Set(rankings.map(r => r.slug)).size).toBe(rankings.length);
  });

  test('every entry is well formed', () => {
    for (const r of rankings) {
      expect(r.brand.length).toBeGreaterThan(0);
      expect(r.model.length).toBeGreaterThan(0);
      expect(r.factories.length).toBeLessThanOrEqual(3);
      expect(MOVEMENT_TYPES).toContain(r.movementType);
      expect(RANKING_TIERS).toContain(r.tier);
    }
  });

  test('almost every entry names a best factory', () => {
    expect(rankings.filter(r => r.factories.length === 0).length).toBeLessThan(rankings.length * 0.05);
  });

  test('classifies movements', () => {
    const r = rankings.find(x => x.movement === '3235 Clone');
    expect(r?.movementType).toBe('clone');
  });
});

describe('glossary', async () => {
  const categories = parseGlossary(await fixture('glossary'));
  const terms = categories.flatMap(c => c.terms);

  test('parses categories and terms', () => {
    expect(categories.length).toBeGreaterThan(3);
    expect(terms.length).toBeGreaterThan(20);
    for (const t of terms) expect(t.definition.length).toBeGreaterThan(0);
  });

  test('decodes entities and splits variants', () => {
    expect(categories.some(c => c.name.includes('&') && !c.name.includes('&amp;'))).toBe(true);
    expect(terms.some(t => t.variants.length > 1)).toBe(true);
  });

  test('separates notes from definitions', () => {
    const noted = terms.filter(t => t.note);
    expect(noted.length).toBeGreaterThan(0);
    for (const t of noted) expect(t.definition).not.toContain(t.note!);
  });
});

describe('factories', async () => {
  const guide = parseFactories(await fixture('factories'));

  test('parses tiers in order', () => {
    expect(guide.tiers.map(t => t.level)).toEqual(['high', 'mid', 'bottom']);
    for (const t of guide.tiers) expect(t.priceRange).toContain('$');
  });

  test('parses factory profiles', () => {
    expect(guide.factories.length).toBeGreaterThan(5);
    const clean = guide.factories.find(f => f.code === 'CF');
    expect(clean?.name).toBe('Clean');
    expect(guide.factories.filter(f => f.raided).every(f => f.specialties.length === 0)).toBe(true);
  });

  test('parses supporting sections', () => {
    expect(guide.communityGuides.length).toBeGreaterThan(0);
    expect(guide.materials.length).toBeGreaterThan(0);
    expect(guide.movements.length).toBeGreaterThan(0);
  });
});

describe('guide', async () => {
  const guide = parseGuide(await fixture('newbie-guide'));

  test('parses numbered steps', () => {
    expect(guide.title.length).toBeGreaterThan(0);
    expect(guide.steps.map(s => s.step)).toEqual(guide.steps.map((_, i) => i + 1));
    for (const s of guide.steps) {
      expect(s.title.length).toBeGreaterThan(0);
      expect(s.text).not.toContain(s.title);
    }
  });

  test('keeps block boundaries in text', () => {
    expect(guide.steps.some(s => s.text.includes('\n'))).toBe(true);
  });
});
