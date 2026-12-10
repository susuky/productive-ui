export default async g=>{
 const p=g.receiver.page;await p.getByText('Workout images and videos',{exact:true}).click();await p.waitForTimeout(300);const s=await g.capture('41-receiver-original-media',p);
 return {image:s.image,dialog:await p.getByRole('dialog').ariaSnapshot(),images:await p.getByRole('dialog').locator('img').evaluateAll(es=>es.map(e=>({alt:e.alt,src:e.currentSrc,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight}))),links:await p.getByRole('dialog').getByRole('link').evaluateAll(es=>es.map(e=>({text:e.innerText,href:e.href,download:e.download})))};
};