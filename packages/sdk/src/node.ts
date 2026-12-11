import dotenv from 'dotenv';
import {setEnvReader} from './client';

let fileEnv: Record<string, string> | undefined;

function dotenvFile(): Record<string, string> {
  if (!fileEnv) {
    fileEnv = {};
    dotenv.config({processEnv: fileEnv, quiet: true});
  }
  return fileEnv;
}

setEnvReader(name => process.env[name] || dotenvFile()[name]);

export * from './index';
