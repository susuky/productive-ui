const {main,pause,shot,snap,save,brief}=require('./base.cjs');
main(async ({base,setup})=>{
const {page:p,context:c}=await setup(320);
for (const key of ['seventh-h32','seventh-h03','fifth-f03','all']){
 await p.goto(base+'?view=results'+(key==='all'?'':'&run='+key));await pause(350);
 const s=await snap(p);save('route-'+key,s);await shot(p,'route-'+key);console.log(key,s.url,s.scroll,s.focus.id,s.items.slice(10,27).map(e=>[e.tag,e.id,e.label,e.rect[1],e.href?.replace(/^https?:\/\/[^/]+/,''),e.target].join(' ')).join('\n'));console.log(await p.evaluate(()=>Array.from(document.querySelectorAll("h2")).filter(e=>e.getClientRects().length).map(e=>e.parentElement.innerText.slice(0,600)).slice(0,1)));
}
await p.goto(base);await pause(250);await p.touchscreen.tap(277,281);await pause(160);await p.touchscreen.tap(123,201);await pause(350);await shot(p,'native-picker');console.log('select',await p.evaluate(()=>[document.activeElement.id,document.activeElement.matches(':open')]));await p.touchscreen.tap(120,335);await pause(180);console.log('tap',await p.evaluate(()=>[document.activeElement.id,document.activeElement.matches(':open'),document.activeElement.value,location.href]));await shot(p,'native-picker-second')
},'routes')
