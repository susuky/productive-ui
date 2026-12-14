import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from '../input/inputs/asciiflow-deps/node_modules/esbuild/lib/main.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const inputs = path.resolve(here, '../input/inputs');
const source = path.join(here, 'asciiflow-upstream');
const destination = path.resolve(here, '../site');
const fonts = path.join(inputs, 'asciiflow-fonts');
process.chdir(source);
const {default: config} = await import(pathToFileURL(path.join(source, 'client/esbuild.config.mjs')));
fs.mkdirSync(destination, {recursive: true});
await build({
  ...config,
  absWorkingDir: source,
  entryPoints: ['client/app.tsx'],
  outfile: path.join(destination, 'bundle.js'),
  bundle: true, minify: true, sourcemap: 'linked', platform: 'browser', target: ['es2020'],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
    SVG_FONT_BASE64: JSON.stringify(fs.readFileSync(path.join(fonts, 'SourceCodePro-Regular.woff2'), 'base64')),
    SVG_FONT_LICENSE: JSON.stringify(fs.readFileSync(path.join(fonts, 'LICENSE.md'), 'utf8')),
  },
  nodePaths: [path.join(inputs, 'asciiflow-deps/node_modules')],
});
fs.cpSync(path.join(source, 'client/public'), path.join(destination, 'public'), {recursive: true});
fs.cpSync(fonts, path.join(destination, 'public/fonts'), {recursive: true});
fs.writeFileSync(path.join(destination, 'index.html'), fs.readFileSync(path.join(source, 'client/index.html'), 'utf8').replaceAll('"/public/', '"./public/'));
fs.copyFileSync(path.join(source, 'LICENSE'), path.join(destination, 'LICENSE'));
console.log('Built ASCIIFlow from output/asciiflow-upstream into site');
