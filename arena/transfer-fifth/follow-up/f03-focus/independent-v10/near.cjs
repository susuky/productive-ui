const {suite,by}=require('./h3.cjs')
let tests={}
for(const [name,op] of [['nudge',async d=>{await d.key('ArrowRight');await d.key('ArrowDown')}],['drag',async d=>d.draw([16,137],[27,144])],['input',async d=>{for(let [id,n] of [['selected_x','32'],['selected_y','153']]){await d.tap('#'+id+' input');await d.key('Control+a');await d.insert(n);await d.key('Enter')}}]]){
 tests[name]=async d=>{
  await d.choose('Cove.svg');await d.at(16,137);let a=await d.state('original')
  await op(d);await d.settle();let b=await d.state('moved')
  let q=by(b,'dock'), old=by(a,'dock')
  let deltas=q.pts.map(([x,y],i)=>[x-old.pts[i][0],y-old.pts[i][1]])
  d.ok('uniform move',deltas.every(([x,y])=>Math.abs(x-deltas[0][0])<0.01&&Math.abs(y-deltas[0][1])<0.01)&&deltas[0].some(Boolean),[q.attr,deltas])
  let saved=await d.save('moved',true)
  let back=b,i=0;while(back.undo>a.undo&&i<6){back=await d.undo('restore-'+(++i))}
  d.ok('exact undo',JSON.stringify(by(back,'dock').pts)===JSON.stringify(old.pts),[i,by(back,'dock').attr])
  while(i>0){await d.redo('forward-'+i);i--}
  await d.fresh();await d.choose(saved,'dock');let re=await d.state('reopened')
  let pt=by(re,'dock').pts[0];await d.at(pt[0]+3,pt[1]-5);await d.key('ArrowDown');let l=await d.state('continued')
  d.ok('continue move',by(l,'dock').pts[0][1]===pt[1]+1,by(l,'dock').attr)
 }
}
suite('near',tests)
