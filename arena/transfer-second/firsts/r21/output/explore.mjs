import {journey} from './launch.mjs';
await journey(async open=>{
let p=await open(320,568,'input');
for(const [key,css] of [['side','.inventory{position:absolute;top:92px;width:100px;height:316px;overflow:auto;padding:0}.inventory .section-title{display:none}#list{grid-template-columns:96px}.workspace{height:345px}.board{margin-left:103px}.foot{justify-content:flex-end}.foot .key{display:none}#list button{flex-direction:column;height:76px;gap:2px}#list .copy span{max-width:84px}'],['selector','.inventory{display:none}.workspace{height:345px}.properties .section-title{justify-content:start;gap:10px}']]){
await p.reload();await p.waitForSelector('#paper [data-id]');
await p.addStyleTag({content:`header{height:48px;gap:0;padding:3px 8px;justify-content:space-between}.brand{width:auto}.brand strong,#undo{display:none}nav{width:auto}nav>button,summary{padding:0 5px}.workspace{grid-template-rows:44px minmax(0,1fr) 28px}.properties{padding:0 10px}form{gap:5px}.section-title{height:42px}label input{margin-top:0}fieldset{display:flex}fieldset:last-child,legend{display:none}.pair{gap:5px} `+css});
await p.locator('[data-id=studio-21]').click();
if(key==='selector')await p.evaluate(()=>{document.querySelector('.properties h2').textContent='Studio pass  ▾';document.querySelector('.properties .section-title').prepend(document.querySelector('#list button:nth-child(2) .chip'))});
await p.screenshot({path:'output/'+key+'.png'});
}
});
