const {suite,by}=require('./h3.cjs')
const tests={}
for(let target of ['tool_clone','tool_delete','tool_move_top']){
 tests[target]=async d=>{
 await d.choose('Cove.svg');await d.tap('#svgcontent #drum')
 let s=await d.state('selected');let loc=d.p.locator('#'+target),rg=await loc.boundingBox()
 await d.drag([d.w-25,22],[d.w-116,22],15);await d.p.waitForTimeout(260)
 for(let i=0;i<4;i++){
 rg=await loc.boundingBox()
 if(rg.x+rg.width>d.w-8){await d.drag([d.w-26,22],[d.w-85,22],14);await d.p.waitForTimeout(240)}
 else break
 }
 rg=await loc.boundingBox()
 const x=rg.x+rg.width/2
 const hit=await d.p.evaluate(x=>document.elementFromPoint(x,21)?.id,x)
 d.notes.push(['hit',x,hit])
 if(hit!==target)throw Error('actual target: '+hit)
 await d.state('aligned');await d.drag([x,21],[Math.max(24,x-95),21],16)
 let after=await d.state('swiped');d.ok('swipe no edit',after.undo===s.undo&&after.shape.map(q=>q.id).join()===s.shape.map(q=>q.id).join(),[s.undo,after.undo])
 await d.tap('#'+target);let result=await d.state('tap');let u=await d.undo('after-undo')
 d.ok('one action',result.undo===s.undo+1&&u.shape.map(q=>q.id).join()===s.shape.map(q=>q.id).join(),[result.next,result.undo])
 }
}
suite('swiping',tests,[[390,640],[320,480]])
