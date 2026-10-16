import {env} from '../config';

export type WpPage = {slug: string; link: string; modified_gmt: string; content: {rendered: string}};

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
