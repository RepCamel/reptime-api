import {env} from '../config';

export type WpPage = {slug: string; link: string; modified_gmt: string; content: {rendered: string}};

export type WpPost = {
  id: number;
  slug: string;
  link: string;
  date_gmt: string;
  modified_gmt: string;
  title: {rendered: string};
  excerpt: {rendered: string};
  content: {rendered: string};
  watch_model?: number[];
  watch_factory?: number[];
};

export type WpTerm = {id: number; slug: string; name: string};

export type WpList<T> = {items: T[]; total: number; totalPages: number};

export class WordPressError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

const USER_AGENT = 'reptime-api (+https://reptime.help)';

export async function wpGet<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<{body: T; headers: Headers}> {
  const url = new URL(`${env.sourceUrl}/wp-json/wp/v2/${path}`);
  for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, String(v));
  let res: Response;
  try {
    res = await fetch(url, {headers: {accept: 'application/json', 'user-agent': USER_AGENT}, signal: AbortSignal.timeout(env.fetchTimeoutMs)});
  } catch (err) {
    throw new WordPressError(`Could not reach ${url.host}: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {code?: string; message?: string} | null;
    throw new WordPressError(`${url.pathname} answered ${res.status}${body?.message ? `: ${body.message}` : ''}`, res.status, body?.code);
  }
  return {body: (await res.json()) as T, headers: res.headers};
}

export async function wpList<T>(path: string, params: Record<string, string | number | undefined>): Promise<WpList<T>> {
  try {
    const {body, headers} = await wpGet<T[]>(path, params);
    return {items: body, total: Number(headers.get('x-wp-total') ?? body.length), totalPages: Number(headers.get('x-wp-totalpages') ?? 1)};
  } catch (err) {
    if (err instanceof WordPressError && err.code === 'rest_post_invalid_page_number') return {items: [], total: 0, totalPages: 0};
    throw err;
  }
}

export async function wpAll<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T[]> {
  const first = await wpList<T>(path, {...params, per_page: 100, page: 1});
  const rest = await Promise.all(
    Array.from({length: Math.max(0, first.totalPages - 1)}, (_, i) => wpList<T>(path, {...params, per_page: 100, page: i + 2})),
  );
  return [first, ...rest].flatMap(p => p.items);
}
