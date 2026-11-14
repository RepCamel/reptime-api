import type {HTMLElement} from 'node-html-parser';
import {callout, load, must, slugify, text, textOrNull, uniqueSlugs} from './html';
import type {Entry, FactoryGuide, FactoryProfile, QualityTier, TierLevel} from '@rt/shared';

const TIER_CLASSES: Record<string, TierLevel> = {'rt-tb-h': 'high', 'rt-tb-m': 'mid', 'rt-tb-l': 'bottom'};

function card(root: HTMLElement, heading: string): HTMLElement | undefined {
  return root.querySelectorAll('.rt-card').find(c => text(c.querySelector('h3')).toLowerCase().startsWith(heading));
}

function listEntries(el: HTMLElement | undefined): Entry[] {
  return (el?.querySelectorAll('.rt-rl li') ?? []).map(li => ({title: text(li.querySelector('.lb')), description: text(li.querySelector('.ds'))}));
}

function tier(el: HTMLElement): QualityTier {
  const badge = must(el.querySelector('.rt-tb'), 'tier badge');
  const level = Object.entries(TIER_CLASSES).find(([cls]) => badge.classList.contains(cls))?.[1] ?? 'mid';
  return {
    level,
    label: text(badge),
    title: text(el.querySelector('h4')),
    description: text(el.querySelector('p')),
    priceRange: textOrNull(el.querySelector('.pr')),
  };
}

function factory(el: HTMLElement): Omit<FactoryProfile, 'slug'> {
  const label = text(el.querySelector('.fn'));
  const focus = text(el.querySelector('.ff'));
  const m = /^(.*?)\s*\(([^)]+)\)$/.exec(label);
  const raided = /raided/i.test(focus);
  return {
    name: m ? m[1] : label,
    code: m ? m[2] : null,
    specialties: raided
      ? []
      : focus
          .split(',')
          .map(s => s.trim())
          .filter(Boolean),
    raided,
  };
}

export function parseFactories(html: string): FactoryGuide {
  const root = load(html);
  const tiers = must(root.querySelectorAll('.rt-tier'), 'quality tiers').map(tier);
  const factories = must(root.querySelectorAll('.rt-fp'), 'factory list').map(factory);
  return {
    tiers,
    factories: uniqueSlugs(factories, f => f.code ?? f.name).map(({slug, ...f}) => ({slug: slugify(slug), ...f})),
    communityGuides: listEntries(card(root, 'community guides')),
    materials: (card(root, 'gold')?.querySelectorAll('.rt-gs') ?? []).map(gs => ({
      title: text(gs.querySelector('h4')),
      description: text(gs.querySelector('p')),
    })),
    movements: listEntries(card(root, 'movements')),
    callouts: root.querySelectorAll('.rt-cb').map(callout),
  };
}
