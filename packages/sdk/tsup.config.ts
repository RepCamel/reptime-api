import {defineConfig} from 'tsup';
import {fileURLToPath} from 'node:url';

const models = fileURLToPath(new URL('../shared/src/models.ts', import.meta.url));

export default defineConfig({
  entry: ['src/index.ts', 'src/node.ts'],
  format: ['esm', 'cjs'],
  dts: {resolve: true, compilerOptions: {types: ['bun'], esModuleInterop: true, baseUrl: '.', paths: {'@rt/shared/models': [models]}}},
  esbuildOptions: options => {
    options.alias = {'@rt/shared/models': models};
  },
  target: 'es2020',
  clean: true,
  sourcemap: true,
  treeshake: true,
});
