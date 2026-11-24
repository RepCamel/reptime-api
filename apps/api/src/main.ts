import 'reflect-metadata';
import {AppModule} from './app.module';
import {APP_VERSION, env} from './config';
import {bootstrapApi} from '@ex-operato/api-kit';

await bootstrapApi(AppModule, {
  host: env.host,
  port: env.port,
  webUrl: env.corsOrigin,
  appVersion: APP_VERSION,
  configure: app => {
    app.setGlobalPrefix('api');
    app.set('etag', 'strong');
  },
});
