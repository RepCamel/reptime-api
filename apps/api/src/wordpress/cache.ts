type Entry<T> = {value: T; fetchedAt: number};

export type Cached<T> = {value: T; fetchedAt: Date; stale: boolean};

export class TtlCache<T> {
  private entries = new Map<string, Entry<T>>();
  private inflight = new Map<string, Promise<Entry<T>>>();
  private errors = new Map<string, string>();

  constructor(
    private ttlMs: number,
    private onStale: (key: string, err: unknown) => void = () => {},
  ) {}

  async get(key: string, load: () => Promise<T>): Promise<Cached<T>> {
    const hit = this.entries.get(key);
    if (hit && Date.now() - hit.fetchedAt < this.ttlMs) return {value: hit.value, fetchedAt: new Date(hit.fetchedAt), stale: false};
    try {
      const fresh = await this.load(key, load);
      return {value: fresh.value, fetchedAt: new Date(fresh.fetchedAt), stale: false};
    } catch (err) {
      if (!hit) throw err;
      this.onStale(key, err);
      return {value: hit.value, fetchedAt: new Date(hit.fetchedAt), stale: true};
    }
  }

  peek(key: string): {fetchedAt: Date; value: T} | undefined {
    const hit = this.entries.get(key);
    return hit && {value: hit.value, fetchedAt: new Date(hit.fetchedAt)};
  }

  error(key: string): string | null {
    return this.errors.get(key) ?? null;
  }

  private load(key: string, load: () => Promise<T>): Promise<Entry<T>> {
    const running = this.inflight.get(key);
    if (running) return running;
    const p = load()
      .then(value => {
        const entry = {value, fetchedAt: Date.now()};
        this.entries.set(key, entry);
        this.errors.delete(key);
        return entry;
      })
      .catch(err => {
        this.errors.set(key, err instanceof Error ? err.message : String(err));
        throw err;
      })
      .finally(() => this.inflight.delete(key));
    this.inflight.set(key, p);
    return p;
  }
}
