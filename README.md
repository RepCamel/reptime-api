# reptime-api

A typed, read-only JSON API over [reptime.help](https://reptime.help). It covers the trusted dealer list, the "Who Makes the Best" factory rankings, the glossary, the factory guide, the buying guide and blog posts.

reptime.help runs WordPress, and its `/wp-json` REST API is public. Each page's content is hand-written HTML (styled `rt-*` blocks, plus a JS data array for the rankings). This API fetches each page through `/wp-json/wp/v2/pages?slug=…`, parses it into structured data, and caches the result in memory. If a refresh fails, the last good copy is served and marked `stale: true`. There is no database.

Built with Bun, NestJS + api-kit, zod and node-html-parser. The repo also contains a TypeScript SDK, [`reptime-sdk`](packages/sdk/README.md).

## Develop

```sh
bun install
cp apps/api/.env.example apps/api/.env
bun run dev            # API on http://127.0.0.1:3200/api
bun run dev:start      # or under pm2 (logs in ./logs)
bun run test           # parser tests against saved fixtures
bun run fixtures       # refresh fixtures from the live site
bun run lint && bun run typecheck
```

The parser tests run against `apps/api/test/fixtures/*.json`, which are snapshots of the WordPress pages. When reptime.help changes its markup, run `bun run fixtures`, then `bun run test`. A failure shows which parser needs updating.

## Endpoints

All routes are under `/api`. Page-backed routes return `{source, data}`, where `source` is `{url, modifiedAt, fetchedAt, stale}`. Responses carry an ETag.

| Route | Query | Returns |
| --- | --- | --- |
| `GET /dealers` | `q`, `forum` (`rwi`\|`repgeek`\|`rwg`), `contact` (`website`\|`whatsapp`\|`email`) | `Dealer[]` |
| `GET /dealers/:slug` | | `Dealer` |
| `GET /rankings` | `q`, `brand` (name or slug), `model`, `factory`, `best=true` (factory is the top pick), `movement` (`clone`\|`asian`\|`miyota`\|`quartz`\|`other`), `tier` (`nwbig`\|`super`\|`standard`) | `Ranking[]` |
| `GET /rankings/brands` | | `Brand[]` with counts |
| `GET /rankings/:slug` | | `Ranking` |
| `GET /glossary` | `q`, `category` | `GlossaryCategory[]` |
| `GET /glossary/:term` | | `GlossaryTerm`, matched by slug or any variant (`CF`, `clean-factory`, `W2C`) |
| `GET /factories` | | `FactoryGuide`: tiers, factories, community guides, materials, movements |
| `GET /factories/:id` | | `FactoryProfile`, matched by slug, name or code |
| `GET /guide` | | `Guide`: numbered steps with `text`, `html`, `tips`, `callouts` |
| `GET /guide/steps/:n` | | `GuideStep` |
| `GET /posts` | `page`, `perPage` (≤50), `q`, `model`, `factory` (taxonomy slug) | `Page<PostSummary>` |
| `GET /posts/:slug` | | `Post` with `html` |
| `GET /terms/models`, `GET /terms/factories` | | WordPress taxonomy terms |
| `GET /sources` | | Cache status for each source page |

Invalid query values return `400` with zod field errors. If reptime.help is unreachable and nothing is cached, the API returns `502`.

Request and response types live in `@rt/shared` (`packages/shared`). `models.ts` holds the plain types and `queries.ts` the zod query schemas.

## SDK

`packages/sdk` is the TypeScript client, published to npm as [`reptime-sdk`](packages/sdk/README.md). It bundles the shared model types into its own declarations, so it has no runtime dependencies.

```sh
bun run sdk:build      # packages/sdk/dist (ESM, CJS, .d.ts)
```

Releases are published from GitHub Actions (`.github/workflows/publish-sdk.yml`) using npm trusted publishing, so no npm token is stored anywhere:

1. Bump `version` in `packages/sdk/package.json` and merge it to `main`.
2. Tag that commit and push the tag: `git tag sdk-v0.1.1 && git push origin sdk-v0.1.1`.

The workflow checks that the tag matches the version, then typechecks, tests, builds and packs the SDK. Packing uses `bun pm pack`, which resolves the `workspace:*` devDependency. It then publishes to npm with provenance.

The first release has to be published from your machine with `bun run sdk:publish`, because trusted publishing is configured on an existing npm package. After that, add the trusted publisher on npmjs.com (package → Settings → Trusted Publisher → GitHub Actions: `RepCamel/reptime-api`, workflow `publish-sdk.yml`, environment `npm`).

## Configuration

| Env | Default | |
| --- | --- | --- |
| `PORT` | `3200` | |
| `HOST` | `127.0.0.1`, or `0.0.0.0` in production | |
| `CORS_ORIGIN` | `*` | |
| `SOURCE_URL` | `https://reptime.help` | |
| `CACHE_TTL_SECONDS` | `900` | How long a parsed page is served before refetching |
| `FETCH_TIMEOUT_MS` | `10000` | |

## Deploy

```sh
docker build -t reptime-api .
docker run -p 3200:3200 reptime-api
```
