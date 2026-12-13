const {test,file,save}=require('./local.cjs')
const fs=require('node:fs')
test('docs',async({start,url})=>{
 let id='queue-v08-productive-ui-converged-1',rows=[]
 const evidence=JSON.parse(fs.readFileSync('docs/arena/runs/'+id+'.json','utf8'))
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
   const {p,act,shot,press,env,errors}=await start(w,h,'arena/?view=results&run='+id)
   let row={w,h,utc:new Date(),url:p.url(),errors}
   const heading=p.getByRole('heading',{name:/productive-ui-visual-task-continuation/})
   const raw=p.getByRole('link',{name:'Raw observations'})
   row.title=await heading.innerText()
   row.headingCount=await heading.getByRole('link').count()
   row.bottomCount=await p.getByRole('link',{name:'Open isolated preview',exact:true}).count()
   row.raw=await raw.getAttribute('href')
   row.meta=await p.locator('#run-content .summary').innerText()
   row.candidate=evidence.candidate
   row.source=evidence.source||null
   row.summary=evidence.summary
   await shot('gap-'+w)
   if(w===1440) {
     await press('Tab')
     row.nextTab=await p.evaluate(()=>({label:document.activeElement.textContent.slice(0,70),role:document.activeElement.tagName,href:document.activeElement.getAttribute('href')}))
   }else{
     await act(heading)
     row.afterTap=p.url()
   }
   await raw.scrollIntoViewIfNeeded()
   await shot('gap-'+w+'-evidence')
   const direct=evidence.candidate.replace(/^docs\//,'')+'/index.html'
   const resp=await p.goto(new URL(direct,url).href)
   await p.waitForTimeout(350)
   row.direct={url:p.url(),status:resp.status(),title:await p.title(),excerpt:(await p.locator('body').innerText()).slice(0,160),controls:await p.locator('button,input,select').count()}
   await shot('gap-'+w+'-actual-product')
   row.failure=row.headingCount===0&&row.bottomCount===0&&row.direct.status===200&&row.direct.controls>0
   console.log(row)
   rows.push(row);await env.close()
 }
 save('gap.json',rows)
})
