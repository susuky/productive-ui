import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const root=path.dirname(fileURLToPath(import.meta.url));
await build({entryPoints:[path.join(root,'WebHarness.tsx')],outfile:path.join(root,'demo','app.js'),
  bundle:true,minify:true,platform:'browser',format:'iife',jsx:'automatic',alias:{'react-native':'react-native-web'},
  define:{'process.env.NODE_ENV':'"production"'},logLevel:'info'});
await fs.copyFile(path.join(root,'book-cover.png'),path.join(root,'demo','book-cover.png'));
