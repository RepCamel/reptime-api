import type {Callout, CalloutKind} from '@rt/shared';
import {parse, type HTMLElement} from 'node-html-parser';

export class ParseError extends Error {}

export function load(html: string): HTMLElement {
  return parse(html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<!--[\s\S]*?-->/g, ''));
}

export function clean(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

export function text(el: HTMLElement | null | undefined): string {
  return el ? clean(el.text) : '';
}

export function textOrNull(el: HTMLElement | null | undefined): string | null {
  return text(el) || null;
}

export function slugify(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function uniqueSlugs<T>(items: T[], base: (item: T) => string): Array<T & {slug: string}> {
  const seen = new Map<string, number>();
  return items.map(item => {
    const root = slugify(base(item)) || 'item';
    const n = (seen.get(root) ?? 0) + 1;
    seen.set(root, n);
    return {...item, slug: n === 1 ? root : `${root}-${n}`};
  });
}

export function must<T>(value: T | null | undefined | [], what: string): T {
  if (value == null || (Array.isArray(value) && value.length === 0)) throw new ParseError(`Source markup changed: ${what} not found`);
  return value as T;
}

const CALLOUT_CLASSES: Record<string, CalloutKind> = {'rt-cb-i': 'info', 'rt-cb-w': 'warning', 'rt-cb-d': 'danger', 'rt-cb-s': 'success'};

export function callout(el: HTMLElement): Callout {
  const kind = Object.entries(CALLOUT_CLASSES).find(([cls]) => el.classList.contains(cls))?.[1] ?? 'info';
  const title = text(el.querySelector('strong'));
  const body = clean(text(el).slice(title.length)).replace(/^[—–-]\s*/, '');
  return {kind, title: title.replace(/[.:]$/, ''), text: body};
}
