import original from './atlas-source/apps/web/vite.config.ts';
import {resolve} from 'node:path';
const owned=import.meta.dirname;
export default {...original,root:resolve(owned,'atlas-source/apps/web'),publicDir:resolve(owned,'atlas-public-small'),cacheDir:resolve(owned,'atlas-vite-cache'),build:{...original.build,outDir:resolve(owned,'atlas-dist'),emptyOutDir:true}};
