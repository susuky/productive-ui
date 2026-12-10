export default async g=>{
 const p=g.receiver.page;await g.fs.mkdir(g.path.join(g.evidence,'original-media'),{recursive:true});
 const downloadPromise=p.waitForEvent('download',{timeout:8000});await p.getByRole('button',{name:'Download original atlas412-setup-reference.png',exact:true}).click();const download=await downloadPromise;
 const target=g.path.join(g.evidence,'original-media/atlas412-setup-reference.png');await download.saveAs(target);
 const actual=await g.fs.readFile(target),original=g.originalNative.entries.find(e=>e.id==='950ed881-c244-4680-93d6-14522ea922b4').bytes;
 await p.getByRole('button',{name:'Preview attachment atlas412-setup-reference.png',exact:true}).click();await p.waitForTimeout(200);const s=await g.capture('42-receiver-original-image-open',p);
 const result={image:s.image,download:target,bytes:actual.length,originalBytesEqual:actual.equals(original),dialogs:await p.getByRole('dialog').evaluateAll(es=>es.map(e=>({label:e.getAttribute('aria-label'),text:e.innerText}))),images:await p.locator('img').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().width>100).map(e=>({alt:e.alt,width:e.naturalWidth,height:e.naturalHeight})))};
 await g.fs.writeFile(g.path.join(g.evidence,'42-original-media-download-result.json'),JSON.stringify(result,null,2));
 return result;
};