const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
const {Glyph,ks,edit}=require('./letters.cjs'),path=require('path');
async function direct(s,label,target){
let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
let origin=label==='old'?path.resolve('explore/old1440-bluff.svg'):label==='new'?cf('export'+wh[0]+'-bluff.svg'):M[0];await Open([origin,'tidal']);await act('#tool_text');let id=target==='cedar'?'tidal':'cove',top=target==='cedar'?'dock':'cool',geo=await Glyph(s,target),upper=await Glyph(s,top),i=target==='cedar'?5:6;
let at=(n,frac,set=geo)=>[set[n][0]+set[n][2]*frac,set[n][1]+set[n][3]*.48];
let left=at(i,.21),right=at(i,.81);await point(...left);await snap('hit left',{left,right,geo,upper});await shot('left');await point(...right);await snap('hit right');await shot('right');await point(...at(3,.3,upper));await snap('hit upper');await point(...at(0,.18));await snap('line beginning');await point(...at(8,.85));await snap('line ending');
await ks(s,'Home','ArrowRight','ArrowRight','End','ArrowLeft','Home');await snap('navigation');await K('End');await K('Control+ArrowLeft');await snap('word left');await K('Control+Shift+ArrowRight');await snap('word selected');await K('ArrowLeft');await snap('word cleared');
let a=at(1,.18),b=at(6,.81);for(let [tag,l,h,c] of [['forward',a,b,'J'],['reverse',b,a,'V'],['cross',at(4,.21,upper),at(2,.82),'W']]){
await drag(...l,...h);await snap(tag,{l,h});await shot(tag);await type(c);await snap(tag+' edit');await cycle(tag,'Control+z','Control+y');await actH('Control+z',tag+' restored')
}
let double=at(6,.22);if(mb){await point(...double);await point(...double)}else await p.mouse.dblclick(...double);await snap('double');await shot('double');await type('Q');await snap('replace');await cycle('replace','Meta+z','Meta+y');await dl('edit')
}
async function canv(s){let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open(M);await edit(s);await K('End');await ime('泥');await snap('commit');await act('#tool_select');let b=await L('#svgcontent').boundingBox();await point(b.x+195,b.y+169);await snap('left text');for(let [i,j] of [['Control+z','Control+y'],['Control+z','Control+Shift+z'],['Meta+z','Meta+y'],['Meta+z','Meta+Shift+z']])await cycle(i+j,i,j);await cycle('bar');await act('#kiln');await K('ArrowRight');await snap('rect');await dl('canvas')
}
async function tab(s){let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open();await act('#silt');await K('ArrowRight');await snap('moved');for(let i=0;i<75;i++){await K('Tab');if(await p.evaluate(()=>document.activeElement.id==='tool_undo'))break}await actH('Enter','undo');await actH('Tab','tab');await actH('Space','redo');await actH('Escape','return');await act('#silt');await K('ArrowDown');await snap('down');await actH('u','bar undo');await act('#cape');await K('ArrowUp');await snap('up');await dl('keys')
}
;(async()=>{await run('export',async s=>{await s.Open(M);await s.dl('bluff')});for(let label of ['old','new','compact'])for(let target of ['cedar','loft'])await run(label+target,s=>direct(s,label,target));await run('canvas',canv);await run('tab',tab)})()
