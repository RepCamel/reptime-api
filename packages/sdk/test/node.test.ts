import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync, writeFileSync} from 'node:fs';
import {ENV_VAR, ReptimeClient} from '../src/node';
import {afterAll, expect, test, beforeAll} from 'bun:test';

const cwd = process.cwd();
const saved = process.env[ENV_VAR];

function capture() {
  const calls: string[] = [];
  const fetch = (async (input: URL | RequestInfo) => {
    calls.push(String(input));
    return Response.json([]);
  }) as typeof globalThis.fetch;
  return {calls, fetch};
}

beforeAll(() => {
  delete process.env[ENV_VAR];
  const dir = mkdtempSync(join(tmpdir(), 'reptime-sdk-'));
  writeFileSync(join(dir, '.env'), `${ENV_VAR}=https://from-dotenv.example.com\n`);
  process.chdir(dir);
});

afterAll(() => {
  process.chdir(cwd);
  if (saved === undefined) delete process.env[ENV_VAR];
  else process.env[ENV_VAR] = saved;
});

test('reads REPTIME_SDK_URL from .env without touching process.env', async () => {
  const {calls, fetch} = capture();
  await new ReptimeClient({fetch}).terms.models();
  expect(calls).toEqual(['https://from-dotenv.example.com/api/terms/models']);
  expect(process.env[ENV_VAR]).toBeUndefined();
});

test('process.env wins over .env', async () => {
  process.env[ENV_VAR] = 'https://from-env.example.com';
  const {calls, fetch} = capture();
  await new ReptimeClient({fetch}).terms.models();
  expect(calls).toEqual(['https://from-env.example.com/api/terms/models']);
});

test('an explicit baseUrl wins over both', async () => {
  const {calls, fetch} = capture();
  await new ReptimeClient({baseUrl: 'https://explicit.example.com', fetch}).terms.models();
  expect(calls).toEqual(['https://explicit.example.com/api/terms/models']);
});
