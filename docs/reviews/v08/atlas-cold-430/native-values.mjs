import fs from 'node:fs/promises';
export async function readNative(file){
 const b=await fs.readFile(file), h=b.indexOf(10)+1, n=b.readUInt32LE(h), manifest=JSON.parse(b.subarray(h+4,h+4+n).toString('utf8'));let p=h+4+n;const stored=new Map();
 while(p<b.length){const nativeChunkId=b.subarray(p,p+32).toString('hex');const size=b.readUInt32LE(p+32);stored.set(nativeChunkId,b.subarray(p+36,p+36+size));p+=36+size;}
 const entries=manifest.entries.map(e=>({...e,bytes:Buffer.concat(e.chunks.map(c=>stored.get(c.sha256)))}));
 const records=entries.find(e=>e.type==='records').bytes.toString('utf8').trim().split('\n').map(l=>JSON.parse(l));
 return {file,manifest,entries,records,byteLength:b.length};
}
export function describeNative(native){return {byteLength:native.byteLength,records:native.manifest.recordCount,attachments:native.entries.filter(e=>e.type==='media').map(e=>({id:e.id,name:e.name,byteLength:e.bytes.length})),types:native.records.reduce((a,r)=>(a[r.type]=(a[r.type]||0)+1,a),{}),sampleKeys:native.records.slice(0,3).map(r=>({type:r.type,keys:Object.keys(r),valueKeys:r.value&&Object.keys(r.value)}))};}
