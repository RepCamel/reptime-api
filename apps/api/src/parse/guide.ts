import type {Guide} from '@rt/shared';
import type {HTMLElement} from 'node-html-parser';
import {callout, clean, load, must, text} from './html';

function blocks(el: HTMLElement): string {
  return el.structuredText.split('\n').map(clean).filter(Boolean).join('\n');
}

export function parseGuide(html: string): Guide {
  const root = load(html);
  const hero = root.querySelector('.rt-hero');
  const steps = must(
    root.querySelectorAll('.rt-card').filter(c => c.querySelector('.rt-sn')),
    'guide steps',
  ).map((card, i) => {
    const label = text(card.querySelector('.rt-sn'));
    const step = Number(/\d+/.exec(label)?.[0] ?? i + 1);
    const title = text(card.querySelector('h3'));
    const tips = card.querySelectorAll('.rt-tips li').map(text);
    const callouts = card.querySelectorAll('.rt-cb').map(callout);
    card.querySelector('.rt-sn')?.remove();
    card.querySelector('h3')?.remove();
    return {step, title, text: blocks(card), html: card.innerHTML.trim(), tips, callouts};
  });
  return {title: text(hero?.querySelector('h2')), intro: text(hero?.querySelector('p')), steps};
}
