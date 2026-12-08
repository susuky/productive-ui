import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const root = process.cwd();
const runName = process.argv[2] || 'portable-native-1';
assert.match(runName, /^portable-native-[1-9][0-9]*$/);
process.argv[2] = runName;
const zip = path.resolve(root, process.argv[3] || '.artifacts/bookshop-date-233/portable-v233/bookshop-refinement-18-offline.zip');
const evidence = path.join(root, 'evidence/v08/bookshop-date-233', runName);
const runtime = path.join(root, '.artifacts/bookshop-date-233', runName);
const unpacked = path.join(runtime, 'unpacked');
await mkdir(evidence);
await mkdir(runtime);
await mkdir(unpacked);
const sourcePath = path.join(root, 'docs/reviews/v08/bookshop-date-233/replay.mjs');
const adapter = {
  archive: zip, extractedDirectory: unpacked,
  existingReplay: path.relative(root, sourcePath),
  afterRoute: '/after/refinement-18/',
  beforeSource: 'evidence/v08/bookshop-date-233/source-before',
  nativeFixture: 'docs/reviews/v08/ordinary-cold-224/operational-inputs.json → nativeInputs.bookshop',
  offlineMethod: 'Same Chrome process; context offline followed by reload. Final cleanup closes Chrome and the server.',
  status: 'preparing'
};
const save = () => writeFile(path.join(evidence, 'portable-adapter.json'), JSON.stringify(adapter, null, 2) + '\n');

function replaceOnce(source, before, after) {
  assert.equal(source.split(before).length, 2, 'Expected the existing replay region exactly once.');
  return source.replace(before, after);
}
try {
  await save();
  execFileSync('python3', ['-m', 'zipfile', '-e', zip, unpacked], {stdio: 'pipe'});
  const names = (await readdir(unpacked)).sort();
  assert.deepEqual(names, [
    'ASSETS.md', 'FONT-LICENSE.txt', 'LICENSE.txt', 'README.txt', 'app.js',
    'catalog.js', 'display.woff2', 'evolution.css', 'index.html', 'owner-config.js',
    'refinement.css', 'styles.css', 'sw.js'
  ].sort());
  adapter.entries = names;

  let replay = await readFile(sourcePath, 'utf8');
  replay = replaceOnce(replay,
    '["/after/refinement-18/", path.join(evidence, "source")]',
    '["/after/refinement-18/", ' + JSON.stringify(unpacked) + ']');
  replay = replaceOnce(replay,
    '  ["/after/refinement-3/", path.join(root, "docs/studies/plain-brief-bookshop/refinement-3")]\n', '');
  const generated = path.join(runtime, 'replay.mjs');
  await writeFile(generated, replay);
  await writeFile(path.join(evidence, 'replay.mjs'), replay);
  adapter.status = 'running';
  await save();
  await import(pathToFileURL(generated).href);
  const results = JSON.parse(await readFile(path.join(evidence, 'results.json'), 'utf8'));
  const cleanup = JSON.parse(await readFile(path.join(evidence, 'cleanup.json'), 'utf8'));
  adapter.status = results.status;
  adapter.cases = results.cases.length;
  adapter.cleanup = cleanup;
  assert.equal(results.status, 'passed');
  assert.equal(results.cases.length, 9);
  assert.equal(cleanup.browserClosed, true);
  assert.equal(cleanup.serverClosed, true);
} catch (error) {
  adapter.status = 'failed';
  adapter.error = error.stack || String(error);
  process.exitCode = 1;
} finally {
  await save();
  console.log(JSON.stringify({portable: adapter.status, cases: adapter.cases, report: path.join(evidence, 'portable-adapter.json')}));
}
