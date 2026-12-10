import {readNative,describeNative} from '../native-values.mjs';import {compareNative} from '../native-compare.mjs';
export default async g=>{
 g.xkey('ctrl+a');g.xtype(g.receiverExport);g.execFileSync('xdotool',['mousemove','1074','800','click','1'],{env:{...process.env,DISPLAY:g.display}});
 let ready=false;for(let i=0;i<50;i++){try{const s=await g.fs.stat(g.receiverExport);if(s.size>0){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}
 if(!ready){const image=await g.desktop('47-receiver-save-first-failure');throw new Error('Native save still pending; retained '+image);}
 g.receiverNative=await readNative(g.receiverExport);
 await g.fs.writeFile(g.path.join(g.evidence,'natives/50-receiver-records-complete.json'),JSON.stringify(g.receiverNative.records,null,2));
 const original=compareNative(g.originalNative,g.receiverNative),source=compareNative(g.sourceNative,g.receiverNative);
 await g.fs.writeFile(g.path.join(g.evidence,'47-original-to-receiver-complete-values.json'),JSON.stringify(original,null,2));await g.fs.writeFile(g.path.join(g.evidence,'47-source-to-receiver-complete-values.json'),JSON.stringify(source,null,2));
 const ownSession=g.receiverNative.records.find(r=>r.type==='record'&&r.value.kind==='sessions'&&r.value.data.name===g.daily.title)?.value;
 const disk=g.execFileSync('df',['-P','/'],{encoding:'utf8'});await g.fs.writeFile(g.path.join(g.evidence,'final-disk.txt'),disk);
 const result={receiver:describeNative(g.receiverNative),original:{records:original.records.originalCount,preserved:original.records.preservedCount,missing:original.records.missing,changed:original.records.changed,drafts:Object.fromEntries(Object.entries(original.drafts).map(([k,v])=>[k,{original:v.originalCount,received:v.receivedCount,equal:v.items.filter(x=>x.equal).length,changed:v.items.filter(x=>!x.equal)}])),media:original.media},sourceChanges:source.records.changed,ownSession,disk};
 await g.fs.writeFile(g.path.join(g.evidence,'47-final-continuity-result.json'),JSON.stringify(result,null,2));
 return {receiverRecords:result.receiver.records,originalPreserved:result.original.preserved,originalMissing:result.original.missing.length,originalChanged:result.original.changed.length,drafts:result.original.drafts,mediaAllEqual:result.original.media.every(x=>x.bytesEqual),sourceChangedIds:result.sourceChanges.map(x=>({id:x.id,kind:x.kind,paths:x.differences.map(d=>d.path)})),ownSession:ownSession?.data,disk};
};