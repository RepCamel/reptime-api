import {expect, test} from 'bun:test';
import {TtlCache} from '../src/wordpress/cache';

test('serves fresh values within the TTL without reloading', async () => {
  const cache = new TtlCache<number>(60_000);
  let calls = 0;
  const load = async () => ++calls;
  expect((await cache.get('k', load)).value).toBe(1);
  expect((await cache.get('k', load)).value).toBe(1);
  expect(calls).toBe(1);
});

test('shares one in-flight load between concurrent callers', async () => {
  const cache = new TtlCache<number>(60_000);
  let calls = 0;
  const load = () => new Promise<number>(r => setTimeout(() => r(++calls), 10));
  const [a, b] = await Promise.all([cache.get('k', load), cache.get('k', load)]);
  expect([a.value, b.value, calls]).toEqual([1, 1, 1]);
});

test('falls back to the stale value when a reload fails', async () => {
  const stale: string[] = [];
  const cache = new TtlCache<number>(1, key => stale.push(key));
  await cache.get('k', async () => 7);
  await Bun.sleep(5);
  const hit = await cache.get('k', async () => {
    throw new Error('down');
  });
  expect(hit).toMatchObject({value: 7, stale: true});
  expect(stale).toEqual(['k']);
  expect(cache.error('k')).toBe('down');
});

test('throws when there is nothing cached to fall back to', async () => {
  const cache = new TtlCache<number>(60_000);
  expect(
    cache.get('k', async () => {
      throw new Error('down');
    }),
  ).rejects.toThrow('down');
});
