module.exports=async({p,c,b,u,wait,shot,ui,context,get,newp,fs,assert})=>{
const row=p=>p.getByRole('article').filter({hasText:'Chairs, stools & small fixes'}).filter({has:p.getByRole("heading",{name:/Chairs/})}),dialog=p=>p.getByRole('dialog'), show=async(p)=>{await wait(80);console.log(await dialog(p).ariaSnapshot().catch(()=>p.locator("body").ariaSnapshot().then(s=>s.slice(-1800))))}
const HOLD='HOLD\n先留一張便箋。\n還在等下一位。', TEMP='TEMP', ORIG='Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.'
const click=async (p,name)=>get(p,name).click(),note=async p=>click(p,/Edit notes for Chairs/), edit=async p=>click(p,/^Edit Chairs/),resume=async p=>click(p,/^Resume draft for Chairs/),start=p=>p.getByRole('textbox',{name:'Starts'}),nh=p=>p.getByRole('textbox',{name:'Handover notes'}),ns=p=>p.getByRole('textbox',{name:'Session notes'}),undo=async p=>click(p,'Undo last change'),esc=async p=>p.keyboard.press('Escape'),details=async p=>{if(!await ns(p).isVisible())await p.getByText('Session details & notes',{exact:true}).click()},files=async p=>p.getByText('Files',{exact:true}).click()
const dl=async (p,stem)=>{await files(p);let d=p.waitForEvent('download');await click(p,/Save workspace/);let f=await d;await f.saveAs(stem+'.json');return JSON.parse(fs.readFileSync(stem+'.json'))}
const open=async (p,stem)=>{await files(p);let d=p.waitForEvent('filechooser');await click(p,/Open workspace/);await (await d).setFiles(stem+'.json');await wait(180)}
const two=async (p,close='Close notes')=>{await note(p);await nh(p).fill(HOLD);await(close?click(p,close):esc(p));await edit(p);await start(p).fill('12:38');await esc(p)}
const active=async q=>q.evaluate(()=>{let s=document.activeElement;return [s.tagName,s.ariaLabel,s.labels?.[0]?.innerText,s.innerText?.slice(0,45),s.value]})
for(let i=0;i<45;i++){await p.keyboard.press('Tab');let l=await active(p);console.log(i,l);if(l[1]?.startsWith('Edit Chairs'))break}
await p.keyboard.press('Enter');await wait();console.log('dialog',await active(p));await shot(p,'desk-key')
for(let i=0;i<6;i++){await p.keyboard.press('Tab');let l=await active(p);console.log(i,l);if(l[2]?.includes('Starts')){await p.keyboard.press('ArrowUp');console.log('tick',await active(p))}}
let m=await context(320,480);let q=await newp(m,u)
const tap=async l=>{await l.scrollIntoViewIfNeeded();await wait(170);let z=await l.boundingBox();let x=z.x+z.width/2,y=z.y+z.height/2;console.log('tap',x,y,await q.evaluate(([x,y])=>document.elementFromPoint(x,y).outerHTML.slice(0,140),[x,y]));await q.touchscreen.tap(x,y);await wait(170)}
await tap(get(q,/^Notes for Chairs/));console.log(await row(q).ariaSnapshot());await shot(q,'small-expanded')
await tap(get(q,/Edit notes for Chairs/));console.log(await dialog(q).ariaSnapshot());await shot(q,'small-note');await tap(nh(q));await q.keyboard.press('Control+a');await q.keyboard.insertText(HOLD);await tap(get(q,'Close notes'));await tap(get(q,/Edit Chairs/));await shot(q,'small-start');await tap(start(q));await shot(q,'small-time');console.log('focus',await active(q))
}
