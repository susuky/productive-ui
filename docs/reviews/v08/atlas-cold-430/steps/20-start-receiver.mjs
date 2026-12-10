import {compareNative} from '../native-compare.mjs';
export default async g=>{
 const comparison=compareNative(g.originalNative,g.sourceNative);
 await g.fs.writeFile(g.path.join(g.evidence,'27-original-to-source-complete-values.json'),JSON.stringify(comparison,null,2));
 const draftSummary=Object.fromEntries(Object.entries(comparison.drafts).map(([k,v])=>[k,{original:v.originalCount,received:v.receivedCount,equal:v.items.filter(x=>x.equal).length,changes:v.items.filter(x=>!x.equal).map(x=>({key:x.key,paths:x.differences.map(d=>d.path)}))}]));
 await g.startApp('receiver',29301);const p=g.receiver.page;p.setDefaultTimeout(6000);
 await p.locator('input[type=text]').fill('receiver430');await p.locator('input[type=password]').fill(g.receiver.access.accessCode);
 try{await p.getByRole('button',{name:'登入',exact:true}).click();await p.waitForTimeout(500);}finally{if(await p.locator('input[type=password]').count())await p.locator('input[type=password]').fill('');}
 const s=await g.capture('28-receiver-genuinely-empty',p);
 return {originalRecords:comparison.records.originalCount,receivedRecords:comparison.records.receivedCount,preservedRecords:comparison.records.preservedCount,missing:comparison.records.missing,changed:comparison.records.changed.map(x=>({id:x.id,kind:x.kind,paths:x.differences.map(d=>d.path)})),draftSummary,image:s.image,emptyBody:s.state.body};
};