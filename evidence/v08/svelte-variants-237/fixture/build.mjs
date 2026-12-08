import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build as bundle} from 'esbuild';
import {compile} from 'svelte/compiler';

const root = path.dirname(fileURLToPath(import.meta.url));
export async function build() {
  const warnings = [];
  await fs.mkdir(path.join(root, 'dist'), {recursive: true});
  await bundle({
    absWorkingDir: root, entryPoints: ['src/main.js'], outfile: 'dist/app.js',
    bundle: true, format: 'esm', platform: 'browser', conditions: ['svelte', 'browser'],
    define: {'process.env.NODE_ENV': '"production"'},
    plugins: [{
      name: 'svelte-component',
      setup(build) {
        build.onLoad({filter: /\.svelte$/}, async ({path: filename}) => {
          const source = await fs.readFile(filename, 'utf8');
          const compiled = compile(source, {filename, generate: 'client', css: 'injected'});
          warnings.push(...compiled.warnings.map(({code, message}) => ({code, message})));
          return {contents: compiled.js.code, loader: 'js', resolveDir: path.dirname(filename)};
        });
      }
    }]
  });
  await fs.copyFile(path.join(root, 'index.html'), path.join(root, 'dist/index.html'));
  return {warnings};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(await build(), null, 2));
}
