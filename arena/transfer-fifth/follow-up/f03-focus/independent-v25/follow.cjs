const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
const {Glyph,ks,edit,focusRange}=require('./letters.cjs'),path=require('path');
async function exact(s){
let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open();await act('#silt');
for(let [f,v,y,k,m] of [['elem_id','beach33','redwood84','Enter','Control'],['elem_class','branchh','verdure','Enter','Meta'],['elem_id','shore95','bay97','Tab','Meta'],['elem_class','pretty0','strong5','Tab','Control'],['elem_class','tidal88','wing2','Enter','Control'],['elem_id','mount23','lava9','Enter','Meta']]){
await enter(f,v,k);await act(input(f));await K(m+'+a');await type(y);await K(k);await snap('rapid '+v+'→'+y);await cycle(y);await act('#svgcontent > g > rect')}
await dl('rapid')
}
async function docs(s){let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open();await act('#silt');await K('ArrowRight');await snap('moved');await Open(['Wharf-49.svg','mint']);await act('se-text#sidepanel_handle');await shot('layers');await snap('two layers',await L('#layerlist').innerText());await act('se-text#sidepanel_handle');await dl('B','#tool_save');await actH('u','A');await dl('A');await actH('r','B');await dl('again');await act('#mint');await K('ArrowLeft');await snap('after');await dl('after')
}
async function extra(s){let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open(M);await edit(s);await focusRange(s,8,4);await ime('灣');await snap('edit');await dl('plain','#tool_save');await snap('saved');await actH('Control+z','undo');await actH('Control+Shift+z','redo');await type('jp');await snap('next');await dl('after')
}
async function check(s){let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,cmp,ime,commit,point}=s;
await Open([path.resolve('follow/doc'+wh[0]+'-again.svg'),'mint']);await act('#mint');await K('ArrowLeft');await snap('move');await dl('next')}
;(async()=>{await run('tap',exact);await run('doc',docs);await run('twolayers',check);await run('ime',extra);await run('orig',extra,[screens[0]],orig)})()
