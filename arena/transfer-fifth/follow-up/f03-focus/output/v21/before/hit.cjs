const {suite}=require('./support.cjs')
async function hit(g,target,index,part){
 const {edit,p,click,key,keys,point,snap,save,shot,type,transfer,old}=g
 await edit(target);await key('Home');await key('ArrowRight');await snap('start',true)
 const hit=await p.evaluate(([sel,i])=>{const e=document.querySelector(sel),r=e.getExtentOfChar(i),t=e.getScreenCTM(),x=t.e+t.a*(r.x+.15*r.width),y=t.f+t.d*(r.y+.45*r.height);return [x,y,document.elementFromPoint(x,y)?.id]},[part,index])
 g.log('target',hit);await point(hit[0],hit[1]);await snap('after-click',true);await type('8');await snap('after-key',true);await shot('after-key')
 const file=await save('click');if(!old)await transfer(file,async n=>{await n.snap('fresh',true)})
}
async function linehit(g){await hit(g,'#north',5,'#lines')}
async function wordhit(g){await hit(g,'#word',4,'#word')}
async function dyhit(g){await hit(g,'#drift tspan:nth-child(2)',5,'#drift')}
suite({linehit,wordhit,dyhit})

