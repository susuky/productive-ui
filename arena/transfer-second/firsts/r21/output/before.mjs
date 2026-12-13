import {journey} from './launch.mjs';
await journey(async open=>{
for (const [w,h] of [[320,568],[1280,800]]){
 const p=await open(w,h,'input');
 await p.screenshot({path:'output/original-'+w+'.png'});
 const state=()=>p.evaluate(()=>[scrollY,...['#paper','#text','[name=x]','#list'].map(s=>[s,Math.round(document.querySelector(s).getBoundingClientRect().y)])]);
 console.log(w,await state());
 await p.locator('[data-id=studio-21]').click();await p.locator('#text').fill('Sunday pass');await p.locator('[name=x]').fill('99');
 console.log('after',await state(),await p.locator('#warning').textContent());await p.locator('#undo').click();
 console.log('undone',await p.locator('[name=x]').inputValue());await p.locator('#pages button').last().click();console.log('spare',await p.locator('#text').inputValue());
}
});
