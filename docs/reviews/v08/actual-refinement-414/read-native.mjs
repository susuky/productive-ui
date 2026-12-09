import fs from 'node:fs';

export function readNative(filename) {
 const buffer=fs.readFileSync(filename);
 const start=Buffer.from('TRAINING-ATLAS-BACKUP\n').length;
 const length=buffer.readUInt32LE(start);
 const manifest=JSON.parse(buffer.subarray(start+4,start+4+length).toString('utf8'));
 let pos=start+4+length;const chunks=[];
 while(pos+36<=buffer.length){const size=buffer.readUInt32LE(pos+32);chunks.push(buffer.subarray(pos+36,pos+36+size));pos+=36+size;}
 const records=chunks.find(b=>b.subarray(0,16).toString('utf8').startsWith('{"type":"header"'));
 const rows=records.toString('utf8').split('\n').filter(Boolean).map(line=>JSON.parse(line));
 return {buffer,manifest,chunks,rows};
}
export function summarize(doc) {
 return {bytes:doc.buffer.length,records:doc.rows.filter(row=>row.type==='record').length,
 media:doc.manifest.entries.filter(entry=>entry.type==='media').length,
 drafts:Object.fromEntries(['planDrafts','trainingDrafts','sessionNoteDrafts'].map(key=>[key,doc.rows[0].value[key].length]))};
}
