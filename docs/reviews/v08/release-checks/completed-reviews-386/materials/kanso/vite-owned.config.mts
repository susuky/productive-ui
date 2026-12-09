import base from "./source/vite.config.ts";
const owned=new URL(".",import.meta.url).pathname;
export default {...base,root:owned+"source",cacheDir:owned+"vite-cache",build:{...base.build,outDir:owned+"dist",emptyOutDir:true}};
