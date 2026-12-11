import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const [product, baselineArg, destinationArg] = process.argv.slice(2);
if (product !== 'atlas' || !baselineArg || !destinationArg) throw new Error('Usage: node prepare-atlas510.mjs atlas COMPLETE_ATLAS506_SOURCE NEW_DESTINATION');
const here = path.dirname(fileURLToPath(import.meta.url));
const map = JSON.parse(fs.readFileSync(path.join(here, 'SOURCE-MAP.json'), 'utf8'));
const source = map.sources.find(item => item.name === product);
const baseline = path.resolve(baselineArg), destination = path.resolve(destinationArg);
if (!fs.statSync(baseline).isDirectory()) throw new Error('The complete baseline source must be a directory.');
if (fs.existsSync(destination)) throw new Error('Use a new destination and retain the complete baseline.');
if (destination.startsWith(baseline + path.sep)) throw new Error('Put the new destination outside the baseline source.');
const publicMedia = path.join(baseline, 'apps/web/public/exercise-media');
if (!fs.statSync(publicMedia).isDirectory()) throw new Error('Provide the complete frozen Atlas 506 source with its existing exercise-media asset dependency.');
const excluded = new Set(['node_modules', 'dist', '.git', '.state', '__pycache__']);
fs.cpSync(baseline, destination, {recursive: true, filter(from) {
  return !path.relative(baseline, from).split(path.sep).some(part => excluded.has(part)) && !from.endsWith('.pyc');
}});
for (let i = 0; i < source.changed.length; i++) {
  const relative = source.changed[i], expected = 'docs/reviews/v08/atlas-completion-510/public/atlas/' + relative;
  if (source.publicOwners[i] !== expected) throw new Error('Unexpected public owner.');
  const target = path.join(destination, relative);
  fs.mkdirSync(path.dirname(target), {recursive:true});
  fs.copyFileSync(path.join(here,'public','atlas',relative),target);
}
console.log(JSON.stringify({candidate:510, product, baseline, destination, overlayFiles:source.changed, sourceFiles:source.files, excludedDirectories:[...excluded], preservedAsset:'apps/web/public/exercise-media', dependenciesInstalled:false, buildRun:false}));
