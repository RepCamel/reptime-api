import type {z} from 'zod';
import {describe, expect, test} from 'bun:test';
import {ReptimeClient, ReptimeError} from '../src';
import {resolveBaseUrl, setEnvReader} from '../src/client';
import type {DealerQuery, GlossaryQuery, PostQuery, RankingQuery} from '@rt/shared';
import type {DealerFilters, GlossaryFilters, PostFilters, RankingFilters} from '../src';

type SameKeys<A, B> = [Exclude<keyof A, keyof B>, Exclude<keyof B, keyof A>] extends [never, never] ? true : false;
const keysMatch: [
  SameKeys<DealerFilters, z.input<typeof DealerQuery>>,
  SameKeys<RankingFilters, z.input<typeof RankingQuery>>,
  SameKeys<GlossaryFilters, z.input<typeof GlossaryQuery>>,
  SameKeys<PostFilters, z.input<typeof PostQuery>>,
] = [true, true, true, true];

function mock(status: number, body: unknown) {
  const calls: string[] = [];
  const fetch = (async (input: URL | RequestInfo) => {
    calls.push(String(input));
    return new Response(JSON.stringify(body), {status, headers: {'content-type': 'application/json'}});
  }) as typeof globalThis.fetch;
  return {calls, client: new ReptimeClient({baseUrl: 'https://api.test/api/', fetch})};
}

describe('ReptimeClient', () => {
  test('filters match the API query schemas', () => {
    expect(keysMatch).toEqual([true, true, true, true]);
  });

  test('builds paths and query strings, skipping empty values', async () => {
    const {calls, client} = mock(200, {source: {}, data: []});
    await client.rankings.list({brand: 'omega', best: true, factory: 'VSF', q: undefined, model: ''});
    await client.dealers.get('dr time/1');
    await client.guide.step(3);
    await client.posts.list({page: 2, perPage: 5});
    expect(calls).toEqual([
      'https://api.test/api/rankings?brand=omega&best=true&factory=VSF',
      'https://api.test/api/dealers/dr%20time%2F1',
      'https://api.test/api/guide/steps/3',
      'https://api.test/api/posts?page=2&perPage=5',
    ]);
  });

  test('returns the parsed body', async () => {
    const {client} = mock(200, [{id: 1, slug: 'vsf', name: 'VSF'}]);
    expect(await client.terms.factories()).toEqual([{id: 1, slug: 'vsf', name: 'VSF'}]);
  });

  test('throws ReptimeError with the API message', async () => {
    const {client} = mock(404, {message: 'No dealer "x"', error: 'Not Found', statusCode: 404});
    const err = await client.dealers.get('x').catch(e => e);
    expect(err).toBeInstanceOf(ReptimeError);
    expect(err).toMatchObject({status: 404, message: 'No dealer "x"', url: 'https://api.test/api/dealers/x'});
  });

  test('summarises validation errors', async () => {
    const {client} = mock(400, {formErrors: [], fieldErrors: {tier: ['Invalid enum value']}});
    expect(client.rankings.list()).rejects.toThrow('Invalid query (tier: Invalid enum value)');
  });

  test('needs a URL from baseUrl or REPTIME_SDK_URL', () => {
    setEnvReader(() => undefined);
    expect(() => new ReptimeClient()).toThrow('set REPTIME_SDK_URL');
    setEnvReader(() => 'https://env.example.com');
    expect(() => new ReptimeClient()).not.toThrow();
  });

  test('treats a bare domain as the api root', () => {
    expect(resolveBaseUrl('https://reptime.example.com')).toBe('https://reptime.example.com/api');
    expect(resolveBaseUrl('https://reptime.example.com/')).toBe('https://reptime.example.com/api');
    expect(resolveBaseUrl(' http://127.0.0.1:3200 ')).toBe('http://127.0.0.1:3200/api');
    expect(resolveBaseUrl('https://reptime.example.com/api/')).toBe('https://reptime.example.com/api');
    expect(resolveBaseUrl('https://example.com/reptime/api')).toBe('https://example.com/reptime/api');
    expect(() => resolveBaseUrl('reptime.example.com')).toThrow('Invalid reptime-api URL');
  });
});
