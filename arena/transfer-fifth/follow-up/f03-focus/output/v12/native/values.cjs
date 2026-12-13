const {suite,put}=require('./h3.cjs')
const tests={}
for(let id of ['tide','bell']){
 tests[id]=async d=>{
 let details=[],events=[]
 d.p.on('pageerror',e=>events.push(e.stack))
 const collect=async tag=>{
 let val=await d.p.evaluate(id=>{let el=document.getElementById(id),input=document.querySelector('#text');return {input:input.value,inputLength:input.value.length,textContent:el.textContent,textLength:el.textContent.length,getNumberOfChars:el.getNumberOfChars(),spans:el.querySelectorAll('tspan').length,xml:el.outerHTML}},id)
 await d.state(tag);details.push({tag,...val,errorsSoFar:events.length})
 }
 await d.choose('layout2-'+id+'-'+d.w+'/translated.svg');await collect('loaded')
 await d.tap('#tool_text');await d.tap('#svgcontent #'+id+' tspan:nth-of-type(1)');await collect('focused')
 await d.key('End');await collect('end')
 await d.tap('#tool_select');await collect('left')
 await d.save('no-change',true);put(d.dir+'values.json',{details,events})
 }
}
suite('values',tests)
