const {suite,by}=require('./h3.cjs')
let tests={}
for(let [id,target,x,y] of [['tide','#tide tspan:nth-of-type(1)',40,108],['dock','#dock',32,153],['bell','#bell tspan:nth-of-type(1)',33,154]]){
 tests[id]=async d=>{
 let {choose,tap,state,key,type,ok,undo,redo,prop,save,fresh,at,settle}=d
 let sel='#svgcontent '+target
 let pick=()=>id==='dock'?at(16,137):tap(sel)
 let get=s=>by(s,id)
 await choose('Cove.svg')
 let orig=await state('start')
 await tap('#tool_text');await pick();await key('Home');await key('ArrowRight');await type('Z');let edit=await state('insert')
 ok('typed',!!get(edit).text.includes('Z'),get(edit).text)
 let u=await undo('restore');ok('preserve source after undo',JSON.stringify(get(u)?.pts)===JSON.stringify(get(orig).pts)&&get(u)?.text===get(orig).text,[get(u)?.text,get(u)?.pts])
 let r=await redo('edited-again');ok('redo text',get(r)?.text===get(edit).text,get(r)?.text)
 await undo('revert',false)
 await tap('#tool_select');await pick();let chosen=await state('pick',false)
 if(!chosen.selection.includes(id))throw Error('selection '+chosen.selection)
 await prop('selected_x',x);await settle();let mx=await state('X')
 await prop('selected_y',y);await settle();let my=await state('XY')
 let delta=(l,r)=>l.pts.map(([a,b],i)=>[a-r.pts[i][0],b-r.pts[i][1]])
 let eq=(l,r)=>JSON.stringify(l)===JSON.stringify(r)
 let ds=delta(get(my),get(orig));ok('translation',ds.every(([a,b])=>Math.abs(a-ds[0][0])<.01&&Math.abs(b-ds[0][1])<.01)&&ds[0].every(Boolean),ds)
 let k=0,prior=my
 while(prior.undo>orig.undo&&k<8){prior=await undo('undo-pos-'+(++k))}
 ok('restore coordinates',eq(get(prior)?.pts,get(orig).pts)&&eq(get(prior)?.attr,get(orig).attr),[k,get(prior)?.pts])
 let fr=prior;for(let j=1;j<=k;j++)fr=await redo('redo-pos-'+j,j===k)
 ok('redo position',eq(get(fr).pts,get(my).pts),get(fr).pts)
 let file=await save('translated',true);await fresh();await choose(file,id);let re=await state('reopened')
 ok('reopen position',eq(get(re).rect,get(my).rect),get(re).pts)
 let xx=get(re).pts[0];await tap('#tool_text');await at(xx[0]+4,xx[1]-5);await state('focus-after-open');await key('Home');await type('R');let later=await state('more')
 ok('continue',get(later).text==='R'+get(orig).text,get(later).text)
 let moreU=await undo('undo-later'),moreR=await redo('redo-later')
 ok('undo edit after reopening',eq(get(moreU).rect,get(my).rect)&&eq(get(moreU).text,get(re).text),[get(moreU).text,get(moreU).rect])
 await save('more',true)
 }
}
suite('layout3',{dock:tests.dock})
