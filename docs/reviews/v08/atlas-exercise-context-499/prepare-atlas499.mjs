import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [product, baselineArg, destinationArg] = process.argv.slice(2);
if (!['atlas', 'kanso'].includes(product) || !baselineArg || !destinationArg) {
  throw new Error('Usage: node prepare-atlas499.mjs atlas|kanso COMPLETE_BASELINE_SOURCE NEW_DESTINATION');
}
const here = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(here, 'SOURCE-MAP.json'), 'utf8'));
const source = manifest.sources.find(item => item.name === product);
const baseline = path.resolve(baselineArg);
const destination = path.resolve(destinationArg);
if (!fs.statSync(baseline).isDirectory()) throw new Error('The complete baseline source must be a directory.');
if (fs.existsSync(destination)) throw new Error('Use a new destination and retain the complete baseline.');
if (destination.startsWith(baseline + path.sep)) throw new Error('Put the new destination outside the baseline source.');
const excluded = new Set(['node_modules', 'dist', '.git', '__pycache__']);
fs.cpSync(baseline, destination, {
  recursive: true,
  filter(from) {
    const parts = path.relative(baseline, from).split(path.sep);
    return !parts.some(part => excluded.has(part)) && !from.endsWith('.pyc');
  }
});
for (let index = 0; index < source.changed.length; index++) {
  const relative = source.changed[index];
  const publicOwner = source.publicOwners[index];
  const expected = 'docs/reviews/v08/atlas-exercise-context-499/public/' + product + '/' + relative;
  if (publicOwner !== expected) throw new Error('Unexpected public owner: ' + publicOwner);
  const owner = path.join(here, 'public', product, relative);
  const target = path.join(destination, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(owner, target);
}
console.log(JSON.stringify({
  candidate: 499, product, baseline, destination,
  overlayFiles: source.changed, sourceFiles: source.files,
  excludedDirectories: [...excluded],
  dependenciesInstalled: false, buildRun: false
}));
