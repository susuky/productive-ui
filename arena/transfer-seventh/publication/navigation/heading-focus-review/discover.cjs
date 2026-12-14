const {main,pause,shot,snap,save,brief}=require('./base.cjs');
main(async ({base,setup})=>{
for (const w of [1440,390,320]) {
const {page:p,context:c,mobile}=await setup(w);
const read=async key=>{await pause(250);let s=await snap(p);save('discover-'+w+'-'+key,s);await shot(p,'discover-'+w+'-'+key);console.log(key,s.url,s.viewport,s.doc,s.scroll,s.focus.label.substring(0,30),s.items.slice(0,22).map(e=>[e.focus?'*':'',e.tag,e.id,e.label,e.value,e.rect.join(','),e.hit?'Y':'N',e.target].join(' ')).join('\n'));return s};
const go=async (s,name,rev=false)=>{
 if(mobile){let e=s.items.find(i=>i.label===name);if(!e.hit)return false;let [x,y,w,h]=e.rect;await p.touchscreen.tap(x+w/2,y+h/2)}
 else{let line=[];for(let i=0;i<16;i++){const label=await p.evaluate(()=>document.activeElement.innerText?.trim().slice(0,20));line.push(label);if(label===name){await p.keyboard.press('Enter');break}await p.keyboard.press(rev?'Shift+Tab':'Tab')}console.log(line)}
 return true;
};
await p.goto(base);let s=await read('home');if(await go(s,'Run')){s=await read('run');if(w===1440){console.log(s.text.slice(0,1800));console.log(await p.evaluate(()=>[...document.querySelectorAll('select')].map(e=>[...e.options].map(o=>[o.value,o.text]))))}if(await go(s,'Results',true)){s=await read('results');console.log(s.text.slice(0,1100));}}
await c.close()
}
},'discover')
