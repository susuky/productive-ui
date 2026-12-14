import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from '../input/inputs/asciiflow-deps/node_modules/esbuild/lib/main.js';
const here=path.dirname(fileURLToPath(import.meta.url));
const source=path.join(here,'asciiflow-upstream');
const destination=path.join(here,'..','site');
process.chdir(source);
const {default:config}=await import(pathToFileURL(path.join(source,'client/esbuild.config.mjs')));
fs.mkdirSync(destination,{recursive:true});
const fonts = path.join(here, '../input/inputs/asciiflow-fonts');
const embedded = {
  SVG_FONT: JSON.stringify(fs.readFileSync(path.join(fonts,'SourceCodePro-Regular.woff2')).toString('base64')),
  SVG_FONT_LICENSE: JSON.stringify(fs.readFileSync(path.join(fonts,'LICENSE.md'),'utf8')),
};
await build({...config,absWorkingDir:source,entryPoints:['client/app.tsx'],outfile:path.join(destination,'bundle.js'),bundle:true,minify:true,sourcemap:'linked',platform:'browser',target:['es2020'],define:{...embedded,'process.env.NODE_ENV':JSON.stringify('production')},nodePaths:[path.join(here,'../input/inputs/asciiflow-deps/node_modules')]});
fs.cpSync(path.join(source,'client/public'),path.join(destination,'public'),{recursive:true});
fs.cpSync(path.join(here,'../input/inputs/asciiflow-fonts'),path.join(destination,'public/fonts'),{recursive:true});
fs.writeFileSync(path.join(destination,'index.html'),fs.readFileSync(path.join(source,'client/index.html'),'utf8').replaceAll('"/public/','"./public/'));
fs.copyFileSync(path.join(source,'LICENSE'),path.join(destination,'LICENSE'));
console.log('Built full upstream app.tsx and common sources. Only emitted static asset URLs are relative to their page.');
