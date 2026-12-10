import {readNative,describeNative} from '../native-values.mjs';
export default async g=>{
 g.sourceExport=g.path.join(g.evidence,'natives/30-source-complete.atlas');
 g.xkey('ctrl+a');g.xtype(g.sourceExport);g.xkey('Return');await g.source.page.waitForTimeout(800);
 const saveImage=await g.desktop('25-source-native-save-complete');
 g.originalNative=await readNative(g.path.join(g.evidence,'inputs/00-complete-input.atlas'));
 g.sourceNative=await readNative(g.sourceExport);
 await g.fs.writeFile(g.path.join(g.evidence,'inputs/00-records-complete.json'),JSON.stringify(g.originalNative.records,null,2));
 await g.fs.writeFile(g.path.join(g.evidence,'natives/30-source-records-complete.json'),JSON.stringify(g.sourceNative.records,null,2));
 const original=describeNative(g.originalNative),source=describeNative(g.sourceNative);
 const media=g.originalNative.entries.filter(e=>e.type==='media').map(e=>{const next=g.sourceNative.entries.find(x=>x.id===e.id);return {id:e.id,name:e.name,originalBytes:e.bytes.length,exportedBytes:next?.bytes.length,bytesEqual:!!next&&e.bytes.equals(next.bytes)}});
 await g.fs.writeFile(g.path.join(g.evidence,'25-source-native-media-comparison.json'),JSON.stringify({original,source,media},null,2));
 return {image:saveImage,original,source,media,page:await g.source.page.locator('main').innerText()};
};