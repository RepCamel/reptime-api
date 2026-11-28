# reptime-sdk

A typed TypeScript client for [reptime-api](https://reptime.help), a JSON API over reptime.help. It covers trusted dealers, "Who Makes the Best" factory rankings, the glossary, the factory guide, the buying guide and posts.

It has no runtime dependencies, uses the platform `fetch`, and ships ESM, CJS and type declarations. It needs Node 20+ or a modern browser, Bun or Deno.

```sh
npm i reptime-sdk
```

```ts
import {ReptimeClient, ReptimeError} from 'reptime-sdk';

const rt = new ReptimeClient({baseUrl: 'https://your-host/api'});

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

## Options

```ts
new ReptimeClient({
  baseUrl: 'https://your-host/api',
  timeoutMs: 10_000,
  headers: {'x-client': 'my-app'},
  fetch: customFetch,
});
```

Enum values ship as constants for building filter UIs: `FORUMS`, `MOVEMENT_TYPES`, `RANKING_TIERS`, `TIER_LEVELS`, `CALLOUT_KINDS`, `PAGE_SLUGS`.
