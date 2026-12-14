import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from './asciiflow-deps/node_modules/esbuild/lib/main.js';
const here=path.dirname(fileURLToPath(import.meta.url));
const source=path.join(here,'asciiflow-upstream');
const destination=path.join(here,'../site');
process.chdir(source);
const {default:config}=await import(pathToFileURL(path.join(source,'client/esbuild.config.mjs')));
fs.mkdirSync(destination,{recursive:true});
// The standalone download includes the same unmodified font as the editor.
const exportFont=fs.readFileSync(path.join(here,'asciiflow-fonts/SourceCodePro-Regular.woff2')).toString('base64');
const license=fs.readFileSync(path.join(here,'asciiflow-fonts/LICENSE.md'),'utf8');
await build({...config,absWorkingDir:source,entryPoints:['client/app.tsx'],outfile:path.join(destination,'bundle.js'),bundle:true,minify:true,sourcemap:'linked',platform:'browser',target:['es2020'],define:{'SVG_EXPORT_FONT':JSON.stringify(exportFont),'SVG_EXPORT_LICENSE':JSON.stringify(license),'process.env.NODE_ENV':JSON.stringify('production')},nodePaths:[path.join(here,'asciiflow-deps/node_modules')]});
fs.cpSync(path.join(source,'client/public'),path.join(destination,'public'),{recursive:true});
fs.cpSync(path.join(here,'asciiflow-fonts'),path.join(destination,'public/fonts'),{recursive:true});
fs.writeFileSync(path.join(destination,'index.html'),fs.readFileSync(path.join(source,'client/index.html'),'utf8').replaceAll('"/public/','"./public/'));
fs.copyFileSync(path.join(source,'LICENSE'),path.join(destination,'LICENSE'));
console.log('Built ASCIIFlow with standalone SVG export.');
