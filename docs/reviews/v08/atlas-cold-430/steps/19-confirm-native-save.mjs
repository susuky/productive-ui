import {readNative,describeNative} from '../native-values.mjs';
export default async g=>{
 g.execFileSync('xdotool',['mousemove','1074','800','click','1'],{env:{...process.env,DISPLAY:g.display}});
 let ready=false;for(let i=0;i<50;i++){try{const stat=await g.fs.stat(g.sourceExport);if(stat.size>0){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}
 const desktop=await g.desktop('26-source-native-dialog-resolved');
 if(!ready)return {ready,image:desktop,body:await g.source.page.locator('main').innerText()};
 g.sourceNative=await readNative(g.sourceExport);
 await g.fs.writeFile(g.path.join(g.evidence,'inputs/00-records-complete.json'),JSON.stringify(g.originalNative.records,null,2));
 await g.fs.writeFile(g.path.join(g.evidence,'natives/30-source-records-complete.json'),JSON.stringify(g.sourceNative.records,null,2));
 const original=describeNative(g.originalNative),source=describeNative(g.sourceNative);
 const media=g.originalNative.entries.filter(e=>e.type==='media').map(e=>{const next=g.sourceNative.entries.find(x=>x.id===e.id);return {id:e.id,name:e.name,originalBytes:e.bytes.length,exportedBytes:next?.bytes.length,bytesEqual:!!next&&e.bytes.equals(next.bytes)}});
 await g.fs.writeFile(g.path.join(g.evidence,'26-source-native-comparison.json'),JSON.stringify({original,source,media},null,2));
 return {ready,image:desktop,original,source,media,recordSamples:g.originalNative.records.slice(0,3)};
};