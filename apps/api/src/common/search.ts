const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

export function matches(q: string | undefined, ...fields: Array<string | null | undefined>): boolean {
  if (!q) return true;
  const hay = norm(fields.filter(Boolean).join(' '));
  return norm(q)
    .split(/\s+/)
    .every(word => hay.includes(word));
}

export function same(a: string, b: string): boolean {
  return norm(a) === norm(b);
}
