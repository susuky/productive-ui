import base from './kanso-source/vite.config.ts';
const owned = new URL('.', import.meta.url).pathname;
export default {...base, root: owned+'kanso-source', cacheDir: owned+'vite-cache', build:{...base.build,outDir:owned+'kanso-dist',emptyOutDir:true}};
