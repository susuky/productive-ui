export default async g=>{
 const p=g.source.page;
 p.once('dialog',async d=>{await g.log('restore-confirm',{type:d.type(),message:d.message()});await d.accept();});
 await p.getByRole('button',{name:'確認還原或接續',exact:true}).click();
 await p.waitForTimeout(1400);
 const restored=await g.capture('05-restore-result',p);
 await p.getByRole('link',{name:'今日',exact:true}).click();
 await p.waitForTimeout(450);
 const s=await g.capture('06-populated-desktop-first',p);
 return {restore:restored.state.body,image:s.image,body:s.state.body,aria:await p.locator('main').ariaSnapshot()};
};