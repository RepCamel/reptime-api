import type {HTMLElement} from 'node-html-parser';
import {FORUMS, type Dealer, type Forum, type Link} from '@rt/shared';
import {clean, load, must, text, ParseError, textOrNull, uniqueSlugs} from './html';

function link(cell: HTMLElement | undefined): Link | null {
  const a = cell?.querySelector('a.lk[href]');
  const url = a?.getAttribute('href');
  return a && url ? {url, label: text(a)} : null;
}

function forum(tag: string): Forum | null {
  const f = tag.toLowerCase();
  return (FORUMS as readonly string[]).includes(f) ? (f as Forum) : null;
}

export function parseDealers(html: string): Dealer[] {
  const rows = must(load(html).querySelectorAll('table tbody tr'), 'dealer table');
  const dealers = rows.map(row => {
    const cells = row.querySelectorAll('td');
    if (cells.length < 6) throw new ParseError(`Dealer row has ${cells.length} cells, expected 6`);
    const [name, site, wa, mail, forums, notes] = cells;
    const email = mail.querySelector('a[href^="mailto:"]')?.getAttribute('href')?.slice('mailto:'.length) ?? null;
    return {
      name: must(textOrNull(name.querySelector('.dn')), 'dealer name'),
      alias: textOrNull(name.querySelector('.da'))?.replace(/^\(|\)$/g, '') ?? null,
      website: link(site),
      whatsapp: link(wa),
      email: email ? clean(decodeURIComponent(email)) : null,
      forums: forums
        .querySelectorAll('.rt-tg')
        .map(t => forum(text(t)))
        .filter((f): f is Forum => f !== null),
      note: textOrNull(notes),
    };
  });
  return uniqueSlugs(dealers, d => d.name).map(({slug, ...d}) => ({slug, ...d}));
}
