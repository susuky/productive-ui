import {journey} from './launch.mjs';
await journey(async open=>{
 for (const [w,h] of [[1280,800],[390,844],[320,568],[768,800]]) {
 const p=await open(w,h);
 const state=()=>p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,...['#paper','#text','[name=x]','#list','#right'].map(s=>[s,...['x','y','width','height'].map(k=>Math.round(document.querySelector(s).getBoundingClientRect()[k]))])]);
 console.log(w,await state());await p.screenshot({path:'output/v-'+w+'.png'});
 await p.locator('[data-id=studio-21]').click();await p.locator('[name=x]').fill('99');await p.locator('[name=x]').press('Enter');
 await p.screenshot({path:'output/v-'+w+'-edit.png'});console.log(w,await state());
 }
});
