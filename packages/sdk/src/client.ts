import type {
  Brand,
  Dealer,
  DealerFilters,
  FactoryGuide,
  FactoryProfile,
  GlossaryCategory,
  GlossaryFilters,
  GlossaryTerm,
  Guide,
  GuideStep,
  Page,
  Post,
  PostFilters,
  PostSummary,
  Ranking,
  RankingFilters,
  Sourced,
  SourceStatus,
  Term,
} from './types';

type Query = Record<string, string | number | boolean | undefined>;

export const ENV_VAR = 'REPTIME_SDK_URL';

type EnvReader = (name: string) => string | undefined;

let readEnv: EnvReader = name => (globalThis as {process?: {env?: Record<string, string | undefined>}}).process?.env?.[name];

export function setEnvReader(reader: EnvReader): void {
  readEnv = reader;
}

export function resolveBaseUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new TypeError(`Invalid reptime-api URL "${raw}". Expected something like https://reptime.example.com`);
  }
  const path = url.pathname.replace(/\/+$/, '');
  return `${url.origin}${path || '/api'}`;
}

export type ReptimeClientOptions = {
  baseUrl?: string;
  fetch?: typeof fetch;
  headers?: Record<string, string>;
  timeoutMs?: number;
};

export type RequestOptions = {signal?: AbortSignal};

export class ReptimeError extends Error {
  readonly name = 'ReptimeError';

  constructor(
    message: string,
    readonly status: number,
    readonly url: string,
    readonly body: unknown,
  ) {
    super(message);
  }
}

function errorMessage(body: unknown, status: number): string {
  if (body && typeof body === 'object') {
    const b = body as {message?: unknown; fieldErrors?: Record<string, string[]>};
    if (typeof b.message === 'string') return b.message;
    if (b.fieldErrors) {
      const fields = Object.entries(b.fieldErrors).map(([k, v]) => `${k}: ${v.join(', ')}`);
      if (fields.length) return `Invalid query (${fields.join('; ')})`;
    }
  }
  return `Request failed with status ${status}`;
}

const seg = (s: string | number) => encodeURIComponent(String(s));

export class ReptimeClient {
  private baseUrl: string;
  private fetchImpl: typeof fetch;

  constructor(private options: ReptimeClientOptions = {}) {
    const raw = options.baseUrl || readEnv(ENV_VAR);
    if (!raw) throw new TypeError(`No reptime-api URL: set ${ENV_VAR} (for example in .env) or pass baseUrl`);
    this.baseUrl = resolveBaseUrl(raw);
    this.fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis);
  }

  readonly dealers = {
    list: (filters: DealerFilters = {}, opts?: RequestOptions) => this.get<Sourced<Dealer[]>>('/dealers', filters, opts),
    get: (slug: string, opts?: RequestOptions) => this.get<Sourced<Dealer>>(`/dealers/${seg(slug)}`, {}, opts),
  };

  readonly rankings = {
    list: (filters: RankingFilters = {}, opts?: RequestOptions) => this.get<Sourced<Ranking[]>>('/rankings', filters, opts),
    brands: (opts?: RequestOptions) => this.get<Sourced<Brand[]>>('/rankings/brands', {}, opts),
    get: (slug: string, opts?: RequestOptions) => this.get<Sourced<Ranking>>(`/rankings/${seg(slug)}`, {}, opts),
  };

  readonly glossary = {
    list: (filters: GlossaryFilters = {}, opts?: RequestOptions) => this.get<Sourced<GlossaryCategory[]>>('/glossary', filters, opts),
    get: (term: string, opts?: RequestOptions) => this.get<Sourced<GlossaryTerm>>(`/glossary/${seg(term)}`, {}, opts),
  };

  readonly factories = {
    guide: (opts?: RequestOptions) => this.get<Sourced<FactoryGuide>>('/factories', {}, opts),
    get: (id: string, opts?: RequestOptions) => this.get<Sourced<FactoryProfile>>(`/factories/${seg(id)}`, {}, opts),
  };

  readonly guide = {
    get: (opts?: RequestOptions) => this.get<Sourced<Guide>>('/guide', {}, opts),
    step: (step: number, opts?: RequestOptions) => this.get<Sourced<GuideStep>>(`/guide/steps/${seg(step)}`, {}, opts),
  };

  readonly posts = {
    list: (filters: PostFilters = {}, opts?: RequestOptions) => this.get<Page<PostSummary>>('/posts', filters, opts),
    get: (slug: string, opts?: RequestOptions) => this.get<Post>(`/posts/${seg(slug)}`, {}, opts),
  };

  readonly terms = {
    models: (opts?: RequestOptions) => this.get<Term[]>('/terms/models', {}, opts),
    factories: (opts?: RequestOptions) => this.get<Term[]>('/terms/factories', {}, opts),
  };

  sources(opts?: RequestOptions): Promise<SourceStatus[]> {
    return this.get<SourceStatus[]>('/sources', {}, opts);
  }

  private async get<T>(path: string, query: Query, opts: RequestOptions = {}): Promise<T> {
    const url = new URL(this.baseUrl + path);
    for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
    const signals = [opts.signal, this.options.timeoutMs ? AbortSignal.timeout(this.options.timeoutMs) : undefined].filter(
      (s): s is AbortSignal => s !== undefined,
    );
    const res = await this.fetchImpl(url, {
      headers: {accept: 'application/json', ...this.options.headers},
      signal: signals.length > 1 ? AbortSignal.any(signals) : signals[0],
    });
    const body: unknown = await res.json().catch(() => null);
    if (!res.ok) throw new ReptimeError(errorMessage(body, res.status), res.status, url.toString(), body);
    return body as T;
  }
}
