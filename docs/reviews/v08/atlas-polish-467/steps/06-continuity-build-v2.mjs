export default async function(g){
 const {fs,path}=g,source=path.join(g.artifacts,'source');const patch=JSON.parse(await fs.readFile(path.join(g.docs,'PREPARED-CONTINUITY-PATCH.json'),'utf8'));
 await fs.cp(path.join(g.evidence,'frames'),path.join(g.evidence,'frames-v1'),{recursive:true});await fs.copyFile(path.join(g.evidence,'matched-comparisons.json'),path.join(g.evidence,'matched-comparisons-v1.json'));
 for(const file of patch.files){const target=path.join(source,file.path);let text=await fs.readFile(target,'utf8');for(const r of file.replacements||[]){if(text.split(r.oldText).length!==2)throw Error('Expected one source match: '+r.oldText);text=text.replace(r.oldText,r.newText);}if(file.append){if(text.includes(file.append.trim()))throw Error('Append already present');text+=file.append;}await fs.writeFile(target,text);}
 const types=await g.run('continuity-types',g.node,['node_modules/typescript/bin/tsc','--noEmit'],source);if(types.code!==0)throw Error(types.output);
 const build=await g.run('continuity-normal-build',g.node,['node_modules/vite/bin/vite.js','build','--config','apps/web/vite.config.ts'],source);if(build.code!==0)throw Error(build.output);
 await fs.cp(path.join(source,'apps/web/dist'),path.join(g.artifacts,'dist'),{recursive:true});
 const receipts=[];for(const kind of ['complete','active']){const app=g.apps['after-'+kind];await app.page.evaluate(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const key of await caches.keys())await caches.delete(key);});await app.page.reload({waitUntil:'networkidle'});await app.page.waitForTimeout(350);receipts.push({kind,title:await app.page.title(),sameContext:true});}
 await fs.writeFile(path.join(g.evidence,'continuity-build.json'),JSON.stringify({changed:patch.files.map(f=>f.path),typecheck:types.code,build:build.code,clients:receipts},null,2));return{types:types.code,build:build.code,clients:receipts};
}
