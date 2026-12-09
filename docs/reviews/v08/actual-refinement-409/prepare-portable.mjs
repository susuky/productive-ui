import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const files=['server/store.mjs','server/graph-view.mjs','src/writer-controls.css','src/components/GraphLinkForm.tsx'];
for(const file of files){const destination=path.join(root,'candidate/source',file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(path.join(root,'candidate',file),destination);}
console.log('Applied the four frozen409 source files to the unpacked400 application.');
