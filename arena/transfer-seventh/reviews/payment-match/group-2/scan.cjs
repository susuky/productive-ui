const {P,R,read,write,join,now,aliases,sizes,run}=require('./client.cjs')
run(async open=>{
 for(const a of aliases){
  for(const size of [sizes[0],sizes[2]]){
   const o={actions:[],contexts:[],browserErrors:[]},s=await open(a,size,o)
   const {p}=s
   async function list(){
   let info=await p.locator('button:visible,input:visible,select:visible,[role=button]:visible,[tabindex]:visible,summary:visible,label[for]:visible').evaluateAll(es=>es.map(e=>[e.tagName+'#'+e.id+'.'+e.className,e.getAttribute('aria-label')||e.title||e.placeholder||e.innerText.replaceAll('\n',' ').slice(0,45),e.tabIndex,e.disabled?'dis':'',e.getAttribute('data-id')||e.getAttribute('data-action')||'']))
   console.log(a,size.join('x'),info.filter(r=>!(/PAY-90[1-35-6]|INV-240[1-35]/.test(r.join(' ')))).map(v=>v.join('|')).join('\n'))
   }
   await list()
   if(s.phone||a==='W28'){const b=read(join(P,'host-visual',a,'attempt-01',size.join('x'),'result.json')).actions.find(z=>z.target==='Files').box
   await s.tap(b.x+b.width/2,b.y+b.height/2,'files');console.log((await p.locator('body').ariaSnapshot()).split('\n').filter(line=>/workspace| JSON| CSV|file/i.test(line)).join('\n'))}
   await s.context.close()
  }
 }
})