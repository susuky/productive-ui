import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from './asciiflow-deps/node_modules/esbuild/lib/main.js';
const here=path.dirname(fileURLToPath(import.meta.url));
const source=path.join(here,'asciiflow-upstream');
const destination=path.join(here,'../../site');
// Bundle the same licensed face into the SVG as the one drawn in the editor.
const fonts=path.join(here, 'asciiflow-fonts');
const face=fs.readFileSync(path.join(fonts, 'SourceCodePro-Regular.woff2')).toString('base64');
const license=fs.readFileSync(path.join(fonts, 'LICENSE.md'), 'utf8');
fs.writeFileSync(path.join(source, 'client/export_font.ts'),
  '// Generated from asciiflow-fonts by asciiflow-build.mjs.\n' +
  'export const typeface = ' + JSON.stringify('data:font/woff2;base64,' + face) + ';\n' +
  'export const license = ' + JSON.stringify(license) + ';\n');
process.chdir(source);
const {default:config}=await import(pathToFileURL(path.join(source,'client/esbuild.config.mjs')));
fs.mkdirSync(destination,{recursive:true});
await build({...config,absWorkingDir:source,entryPoints:['client/app.tsx'],outfile:path.join(destination,'bundle.js'),bundle:true,minify:true,sourcemap:false,platform:'browser',target:['es2020'],define:{'process.env.NODE_ENV':JSON.stringify('production')},nodePaths:[path.join(here,'asciiflow-deps/node_modules')]});
fs.cpSync(path.join(source,'client/public'),path.join(destination,'public'),{recursive:true});
fs.cpSync(path.join(here,'asciiflow-fonts'),path.join(destination,'public/fonts'),{recursive:true});
fs.writeFileSync(path.join(destination,'index.html'),fs.readFileSync(path.join(source,'client/index.html'),'utf8').replaceAll('"/public/','"./public/'));
fs.copyFileSync(path.join(source,'LICENSE'),path.join(destination,'LICENSE'));
console.log('Built ASCIIFlow web client in',destination);
