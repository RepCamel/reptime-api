# reptime-sdk

A typed TypeScript client for [reptime-api](https://reptime.help), a JSON API over reptime.help. It covers trusted dealers, "Who Makes the Best" factory rankings, the glossary, the factory guide, the buying guide and posts.

It uses the platform `fetch` and ships ESM, CJS and type declarations. It needs Node 20+ or a modern browser, Bun or Deno. Its only dependency is `dotenv`, which only the Node build loads.

```sh
npm i reptime-sdk
```

Point it at your reptime-api server with `REPTIME_SDK_URL`, in the environment or a `.env` file:

```ini
REPTIME_SDK_URL=https://reptime.example.com
```

```ts
import {ReptimeClient, ReptimeError} from 'reptime-sdk';

const rt = new ReptimeClient();

const {data: daytonas} = await rt.rankings.list({brand: 'rolex', model: 'daytona', factory: 'VSF', best: true});
const {data: dealers, source} = await rt.dealers.list({forum: 'rwi', contact: 'whatsapp'});
const {data: term} = await rt.glossary.get('W2C');

try {
  await rt.dealers.get('unknown');
} catch (err) {
  if (err instanceof ReptimeError) console.log(err.status, err.message);
}
```

Page-backed calls resolve to `{source, data}`. `source` says which reptime.help page the data came from (`url`), when that page was last edited (`modifiedAt`), when the API fetched it (`fetchedAt`), and whether the API is serving a cached copy because the source was unreachable (`stale`).

## Methods

| Method | Returns |
| --- | --- |
| `dealers.list({q, forum, contact})` / `dealers.get(slug)` | `Dealer` |
| `rankings.list({q, brand, model, factory, best, movement, tier})` / `rankings.get(slug)` / `rankings.brands()` | `Ranking`, `Brand` |
| `glossary.list({q, category})` / `glossary.get(termOrVariant)` | `GlossaryCategory`, `GlossaryTerm` |
| `factories.guide()` / `factories.get(slugNameOrCode)` | `FactoryGuide`, `FactoryProfile` |
| `guide.get()` / `guide.step(n)` | `Guide`, `GuideStep` |
| `posts.list({page, perPage, q, model, factory})` / `posts.get(slug)` | `Page<PostSummary>`, `Post` |
| `terms.models()` / `terms.factories()` | `Term[]` |
| `sources()` | `SourceStatus[]` |

Every method takes an optional last argument `{signal}` for cancellation.

## Configuration

The client takes its server URL from, in order:

1. the `baseUrl` option;
2. `REPTIME_SDK_URL` in `process.env`;
3. `REPTIME_SDK_URL` in a `.env` file in the working directory, read with dotenv (Node only).

Without a URL, `new ReptimeClient()` throws. The `.env` file is read into a private object, so the SDK doesn't change your app's `process.env`.

Give the base domain, e.g. `https://reptime.example.com`, and the client adds the API's `/api` prefix. A URL that already has a path (`https://example.com/reptime/api`) is used as-is.

In browsers there is no environment, so pass `baseUrl`. Bundlers pick the browser build, which doesn't include dotenv.

```ts
new ReptimeClient({
  baseUrl: 'https://reptime.example.com',
  timeoutMs: 10_000,
  headers: {'x-client': 'my-app'},
  fetch: customFetch,
});
```

Enum values ship as constants for building filter UIs: `FORUMS`, `MOVEMENT_TYPES`, `RANKING_TIERS`, `TIER_LEVELS`, `CALLOUT_KINDS`, `PAGE_SLUGS`.
