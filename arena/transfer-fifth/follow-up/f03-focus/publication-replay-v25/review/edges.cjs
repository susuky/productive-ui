const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
const {Glyph,ks,edit}=require('./letters.cjs'),path=require('path');
async function edges(s,old){let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open(old?['explore/old1440-bluff.svg','tidal']:M);await act('#tool_text');
for(let [id,tag,pos,character] of [['dock','firstEnd',7.82,'Y'],['cedar','secondStart',.19,'F'],['cedar','secondEnd',8.87,'Q']]){
let g=(await Glyph(s,id))[Math.floor(pos)],x=g[0]+g[2]*(pos%1),y=g[1]+g[3]*.51;await point(x,y);await snap(tag,{g,x,y});await type(character);await snap(tag+' typed');await shot(tag);await cycle(tag,'Control+z','Control+y');await actH('Control+z',tag+' back')}
await K('End');await snap('End');await type('Z');await snap('End Z');await actH('Control+z','back');await K('Home');await snap('Home');await type('W');await snap('Home W');await actH('Control+z','back2');if(!mb){let g=(await Glyph(s,'cedar'))[1];await p.mouse.dblclick(g[0]+4,g[1]+10);await snap('first word');await type('SG');await snap('first edited');await shot('word')}
else{let g=(await Glyph(s,'cedar'))[0],e=(await Glyph(s,'cedar'))[2];await drag(g[0]+2,g[1]+8,e[0]+8,e[1]+8);await snap('first word');await type('SG');await snap('first edited')}
await dl('edge')
}
async function prop(s){let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open();await act('#silt');for(let [f,v,y,k,m] of [['elem_id','beach33','redwood84','Enter','Control'],['elem_class','branchh','verdure','Enter','Meta'],['elem_id','shore95','bay97','Tab','Meta'],['elem_class','pretty0','strong5','Tab','Control']]){
await enter(f,v,k);let t=await L(input(f)).boundingBox();if(t&&t.x>1&&t.x+t.width<wh[0])await point(t.x+t.width*.65,t.y+t.height*.5);else await act(input(f));await K(m+'+a');await type(y);await K(k);await snap('rapid '+v+'→'+y,{t});await cycle(y);await act('#svgcontent > g > rect')}
await dl('rapid')
}
;(async()=>{await run('compact',s=>edges(s,false));await run('legacy',s=>edges(s,true));await run('tap',prop)})()
