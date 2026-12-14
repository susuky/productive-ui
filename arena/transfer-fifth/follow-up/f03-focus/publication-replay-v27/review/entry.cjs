const {run,A,U,N}=require('./common.cjs')
let tasks={}
for(let mode of ['double','triple','textTool','loc'])tasks['entry-'+mode]=async t=>{
let {p,k,key,open,act,shape,point,abs,mark,mobile,check,events}=t;await open(U)
let x=await abs(42,165),tap=async()=>mobile?p.touchscreen.tap(...x):p.mouse.click(...x)
if(mode==='textTool'){await act('#tool_text');await tap()}
else if(mode==='loc'){await act('#pool');await act('#pool')}
else if(mobile)for(let i=0;i<(mode==='double'?2:3);i++)await tap()
else await p.mouse.click(...x,{clickCount:mode==='double'?2:3})
let s=await mark('initial',true);await k.type("ji");let q=await mark("type",true)
console.log(t.width,mode,s.focus,s.text,q.text,q.objects.pool?.content,events.filter(a=>['dblclick','click'].includes(a[1])).slice(2).map(e=>[e[0],e[1],e[3].slice(0,13),e[5]]))
}
run(tasks)