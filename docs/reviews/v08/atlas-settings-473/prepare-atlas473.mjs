import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const [baseline, destination] = process.argv.slice(2);
if (!baseline || !destination) throw Error('Usage: node prepare-atlas473.mjs <atlas463-b-source> <new-atlas473-source>');
const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.resolve(baseline), target = path.resolve(destination);
const skip = new Set(['node_modules', 'dist', '.git', '__pycache__']);
await fs.cp(source, target, {
 recursive:true,
 verbatimSymlinks:true,
 filter:file => !path.relative(source,file).split(path.sep).some(part => skip.has(part)),
});
async function copyOverlay(directory, relative='') {
 for (const entry of await fs.readdir(path.join(directory,relative), {withFileTypes:true})) {
  const file=path.join(relative,entry.name);
  if(entry.isDirectory()) await copyOverlay(directory,file);
  else if(entry.isFile()) {
   await fs.mkdir(path.dirname(path.join(target,file)), {recursive:true});
   await fs.copyFile(path.join(directory,file),path.join(target,file));
  }
 }
}
await copyOverlay(path.resolve(here,'../atlas-polish-467/public-source'));
await copyOverlay(path.join(here,'public-source'));
process.stdout.write(JSON.stringify({source:target,layers:['Atlas 463 B','Atlas 467','Atlas 473']})+'\n');
