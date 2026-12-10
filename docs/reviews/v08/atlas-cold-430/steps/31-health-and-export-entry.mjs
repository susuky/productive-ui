export default async g=>{
 const p=g.receiver.page;await p.keyboard.press('Escape');const outer=p.getByRole('dialog',{name:'Workout attachments',exact:true});if(await outer.isVisible())await outer.getByRole('button',{name:'Close',exact:true}).click();
 await p.getByRole('link',{name:'Health',exact:true}).click();await p.waitForTimeout(250);const s=await g.capture('43-receiver-health',p);
 const kinds=g.originalNative.records.filter(r=>r.type==='record').reduce((a,r)=>(a[r.value.kind]=(a[r.value.kind]||0)+1,a),{});
 return {image:s.image,main:await p.locator('main').innerText(),aria:await p.locator('main').ariaSnapshot(),kinds};
};