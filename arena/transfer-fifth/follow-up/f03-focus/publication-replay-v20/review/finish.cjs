const {suite}=require('./support.cjs')
async function coord(g){
 const {snap,set,click,cycle,key,transfer,save,shot}=g
 await g.p.waitForTimeout(150);const tests=[['selected_x','14.75%','Enter','paste'],['selected_y','21.25%','Tab','type'],['rect_height','11.25mm','#barge','whole'],['selected_x','-4.625','Tab','type'],['selected_y','0','Enter','whole'],['selected_x','17.875','Enter','type'],['rect_width','0.578125px','Enter','paste']]
 for(const [id,v,end,m] of tests){
  const r=await g.loc('#mast').boundingBox();await g.point(r.x+21,r.y+8);await set(id,v,end,m);await cycle(id+'-'+v,true)
 }
 const svg=await save('coordinates');await transfer(svg,async n=>{await n.snap('fresh-coordinates',true)})
}


async function pointer(g){
 const {key,p,click,snap,edit,type,drag,point,shot,ime,commit,save,transfer}=g
 await edit('#word');await key('End')
 const coords=async (s,i,frac=.2)=>p.evaluate(([s,i,frac])=>{let e=document.querySelector(s),b=e.getExtentOfChar(i),t=e.getScreenCTM();return [t.e+(b.x+frac*b.width)*t.a,t.f+(b.y+0.55*b.height)*t.d]},[s,i,frac])
 const pos=await coords('#word',2);await point(...pos);await snap('point',true);await type('R');await snap('typed-after-point',true);await key('Control+z');await snap('undo-point',true)
 if(!await p.evaluate(()=>document.activeElement.id==='text'))await edit('#word')
 await drag(...await coords('#word',5,.85),...await coords('#word',1,.2));await snap('drag-select',true);await shot('selected');await type('9');await snap('typed-after-drag',true);await key('Control+z');await snap('undo-drag',true)
 await click('#tool_select');await edit('#south');await point(...await coords('#lines',5,.12));await snap('point-second',true);await shot('point-second');await type('J');await snap('type-second',true);await key('Control+z');await snap('undo-second',true)
 await key('Escape');await save('point')
}
async function composeForward(g){
 const {edit,key,keys,ime,commit,snap,shot,save,transfer,type}=g
 await edit('#word');await keys('Home','ArrowRight','Shift+ArrowRight','Shift+ArrowRight','Shift+ArrowRight');await snap('forward',true)
 await ime('ㄉㄨㄥ');await ime('');await snap('cancel',true);await shot('cancel')
 await ime('ㄒ');await ime('ㄒㄩㄝ');await commit('雪');await snap('snow',true);await key('Control+z');await snap('undo-snow',true)
 await key('Control+y');await snap('redo-snow',true);await type('LL');await snap('follow',true);await key('Escape');await save('forward')
}
async function oldarrow(g){
 const {click,set,put,key,snap,save,shot}=g
 await click('#mast');await put('#rect_width input','0.625px');await key('ArrowDown');await snap('draft-down',true);await shot('draft');await key('Enter');await snap('entered',true);await save('bound')
}
async function oldselection(g){
 const {click,p,shot,dump,log}=g
 await click('#mast');await p.keyboard.down('Shift');await click('#barge');await p.keyboard.up('Shift');log('two',await dump('#selectedBox0,#selectedBox1'));await p.keyboard.down('Shift');await click('#mast');await p.keyboard.up('Shift');log('one',await dump('#selectedBox0,#selectedBox1'));await shot('one')
}
suite({coord,pointer,composeForward,oldarrow,oldselection})

