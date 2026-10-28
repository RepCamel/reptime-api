import type {MovementType, Ranking, RankingTier} from '@rt/shared';
import {clean, must, slugify, ParseError, uniqueSlugs} from './html';

const FIELD = /(\w+)\s*:\s*"((?:[^"\\]|\\.)*)"/g;
const MOVEMENT_KEYWORDS: MovementType[] = ['clone', 'asian', 'miyota', 'quartz'];

function movementType(movement: string): MovementType {
  const m = movement.toLowerCase();
  return MOVEMENT_KEYWORDS.find(k => m.includes(k)) ?? 'other';
}

function tier(t: string): RankingTier {
  return t === 'nwbig' || t === 'super' ? t : 'standard';
}

function fields(literal: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [, key, raw] of literal.matchAll(FIELD)) out[key] = clean(JSON.parse(`"${raw}"`) as string);
  return out;
}

export function parseRankings(html: string): Ranking[] {
  const array = must(/var\s+D\s*=\s*\[([\s\S]*?)\]\s*;/.exec(html)?.[1], 'rankings data array');
  const literals = must(array.match(/\{[^{}]*\}/g), 'ranking entries');
  const rows = literals.map(literal => {
    const f = fields(literal);
    if (!f.b || !f.f) throw new ParseError(`Ranking entry is missing brand or model: ${literal}`);
    return {
      brand: f.b,
      brandSlug: slugify(f.b),
      model: f.f,
      reference: f.r ?? '',
      movement: f.m ?? '',
      movementType: movementType(f.m ?? ''),
      factories: [f.f1, f.f2, f.f3].filter((x): x is string => Boolean(x)),
      tier: tier(f.t ?? ''),
      note: f.n || null,
    };
  });
  return uniqueSlugs(rows, r => `${r.brand} ${r.model} ${r.reference}`).map(({slug, ...r}) => ({slug, ...r}));
}
