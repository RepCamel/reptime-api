FROM oven/bun:1.4 AS build
WORKDIR /app
COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/
COPY packages/shared/package.json packages/shared/
RUN bun install --frozen-lockfile --production
COPY . .

FROM oven/bun:1.4
WORKDIR /app
ENV NODE_ENV=production PORT=3200
COPY --from=build /app /app
EXPOSE 3200
CMD ["bun", "apps/api/src/main.ts"]
