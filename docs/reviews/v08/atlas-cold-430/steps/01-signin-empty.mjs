export default async g=>{
 const p=g.source.page;
 await p.locator('input[type="text"]').fill('reviewer430');
 await p.locator('input[type="password"]').fill(g.source.access.accessCode);
 try{await p.getByRole('button',{name:'登入',exact:true}).click();await p.waitForTimeout(600);}
 finally{if(await p.locator('input[type="password"]').count())await p.locator('input[type="password"]').fill('');}
 const s=await g.capture('01-empty-desktop-first',p);
 return {image:s.image,body:s.state.body,fields:s.state.fields};
};