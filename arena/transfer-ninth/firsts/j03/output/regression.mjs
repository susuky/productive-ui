import {serve} from './browser.mjs';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {once} from 'node:events';
const require=createRequire(import.meta.url);
const cli=path.join(path.dirname(require.resolve('playwright/package.json')),'cli.js');
const src=fs.readFileSync('output/asciiflow-upstream/e2e/app.spec.js','utf8');
fs.writeFileSync('output/native.spec.js',src.replace('"@playwright/test"','"playwright/test"'));
await serve(async origin=>{
const child=spawn(process.execPath,[cli,'test','--config','output/regression.config.mjs'],{stdio:'inherit',env:{...process.env,APP_ORIGIN:origin}});
const [code]=await once(child,'exit');process.exitCode=code;
});
