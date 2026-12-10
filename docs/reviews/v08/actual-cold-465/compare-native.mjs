import {isDeepStrictEqual as equal} from 'node:util';
export function compareNative(before,after){
 const records=n=>n.records.filter(r=>r.type==='record').map(r=>r.value);
 const a=records(before),b=records(after),bm=new Map(b.map(r=>[r.id,r]));
 const differences=[];
 for(const x of a){const y=bm.get(x.id);if(!y){differences.push({id:x.id,kind:x.kind,missing:true});continue;}const keys=new Set([...Object.keys(x),...Object.keys(y)]);const changed=[...keys].filter(k=>k!=='userId'&&!equal(x[k],y[k]));if(changed.length)differences.push({id:x.id,kind:x.kind,changed,dataChanged:!equal(x.data,y.data),dataFields:[...new Set([...Object.keys(x.data||{}),...Object.keys(y.data||{})])].filter(k=>!equal(x.data?.[k],y.data?.[k]))});}
 const media=before.entries.filter(e=>e.type==='media').map(e=>{const other=after.entries.find(x=>x.type==='media'&&x.id===e.id);return {name:e.name,bytes:e.bytes.length,present:!!other,fullBytesEqual:!!other&&e.bytes.equals(other.bytes)};});
 const ah=before.records.find(r=>r.type==='header').value,bh=after.records.find(r=>r.type==='header').value;
 const drafts={};for(const key of ['planDrafts','trainingDrafts','sessionNoteDrafts']){const x=ah[key]||[],y=bh[key]||[];drafts[key]={beforeCount:x.length,afterCount:y.length,fullValuesEqual:equal(x,y)};}
 return {beforeRecords:a.length,afterRecords:b.length,missingOriginalIds:a.filter(x=>!bm.has(x.id)).map(x=>x.id),addedIds:b.filter(x=>!a.some(y=>y.id===x.id)).map(x=>x.id),unchangedRecordsExcludingOwner:a.length-differences.length,recordDifferences:differences,media,drafts,ownerReassigned:ah.ownerId!==bh.ownerId};
}
export async function run(s){const result=compareNative(s.original,s.sourceNative);s.out(result);await s.fs.writeFile(s.path.join(s.base,'original-to-source.json'),JSON.stringify(result,null,2));s.compareNative=compareNative;}
