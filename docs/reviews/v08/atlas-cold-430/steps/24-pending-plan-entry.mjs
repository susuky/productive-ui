export default async g=>{
 const p=g.receiver.page;await p.getByRole('article',{name:'December Base — three calm mornings',exact:true}).getByRole('button',{name:'Open program',exact:true}).click();await p.waitForTimeout(200);const s=await g.capture('35-receiver-original-program',p);
 const refs=g.originalNative.records.filter(r=>r.type==='record'&&r.value.kind==='media_links').map(r=>{const target=g.originalNative.records.find(x=>x.type==='record'&&x.value.id===r.value.data.targetId);return {link:r.value.data,target:target&&{id:target.value.id,kind:target.value.kind,name:target.value.data.name,title:target.value.data.title,sessionId:target.value.data.sessionId}};});
 await g.fs.writeFile(g.path.join(g.evidence,'35-media-targets.json'),JSON.stringify(refs,null,2));
 return {image:s.image,main:await p.locator('main').innerText(),aria:await p.locator('main').ariaSnapshot(),refs};
};