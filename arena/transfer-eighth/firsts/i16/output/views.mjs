import {lab} from './lab.mjs';
const run=process.argv[2];
await lab(async fresh=>{
for(const [w,h] of [[1440,900],[390,640],[320,480]]){
 const {page:p,context}=await fresh(w,h);
 const shot=async name=>{
   console.log(name,await p.evaluate(()=>[...document.querySelectorAll('#desk,#readout,#sheet,#list,dialog[open],#go')].filter(i=>i.offsetWidth).map(i=>[i.id,i.offsetWidth,i.offsetHeight,i.scrollWidth,i.scrollHeight,Math.round(i.getBoundingClientRect().top)])));
   await p.screenshot({path:'output/'+run+'-'+w+'-'+name+'.png'});
 };
 await shot('opening');
 if(w<800){
 await p.locator('#switch').tap();
 await shot('sheet');
 await p.locator('#search').tap();
 await p.keyboard.type('12');
 await p.locator('.next[data-id="C-016"]').tap();
 await p.locator('#go').tap();
 await shot('active');
 await p.locator('#edit-current').tap();
 await shot('editing');
 }else{
 await p.keyboard.press('g');
 await p.getByRole('button',{name:'Set next to LX 12',exact:true}).click();
 await p.keyboard.press('g');
 await shot('active');
 }
 await context.close();
}
});
