import {spawnSync} from 'node:child_process';
import {symlinkSync} from 'node:fs';
import {resolve} from 'node:path';
const root=import.meta.dirname;
const result=spawnSync(process.execPath,[resolve(root,'atlas-source/node_modules/vite/bin/vite.js'),'build','--config',resolve(root,'build.config.mts'),'--configLoader','native'],{cwd:root,stdio:'inherit'});
if(result.status!==0)process.exit(result.status||1);
symlinkSync('../../atlas-media',resolve(root,'atlas-dist/exercise-media'),'dir');
