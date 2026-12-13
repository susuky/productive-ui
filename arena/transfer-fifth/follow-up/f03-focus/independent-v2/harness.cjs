'use strict'
const fs=require('node:fs'),path=require('node:path')
const {launch,editorContext,openEditorPage,snapshot,screens}=require('../../../private/svg/editor.cjs')
const sites={candidate:'../app/dist/editor',original:'/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'}
const fixtures='../../../private/svg/fixtures'
const write=(file,v)=>fs.writeFileSync(file,JSON.stringify(v,null,2)+'\n')
const table=async (name,cases,run)=>{
  const browser=await launch()
  try{
    const dir=path.join(process.argv[2]||'replay',name)
    fs.mkdirSync(dir,{recursive:true})
    const out=[]
    let idx=0
    const processOne=async()=>{
      while(idx<cases.length){
        const args=cases[idx++],size=screens.find(([w])=>w===args[0]),id=args.join('-'),d=path.join(dir,id)
        fs.mkdirSync(d)
        const alerts=[],steps=[],checks=[],errors=[],contexts=[],downloads=[]
        let e
        const report={id,size,chrome:browser.version(),mobileTouch:size[0]<600,checks,errors,downloads,steps,alerts}
        const note=(op,data={})=>{steps.push({op,...data});write(path.join(d,'journal.json'),report)}
        const check=(what,ok,observed)=>{checks.push({what,ok:!!ok,observed});if(!ok) console.log('FAIL',id,what,observed)}
        const shoot=async(label)=>{await e.page.screenshot({path:path.join(d,label+'.png'),timeout:4000})}
        const start=async(context)=>{
          if(!context){
            context=await editorContext(browser,sites[args[1]],size,errors)
            contexts.push(context)
            context.on('page',p=>p.on('dialog',async dialog=>{alerts.push({type:dialog.type(),message:dialog.message()});await dialog.accept()}))
          }
          e=await openEditorPage(context)
          e.page.setDefaultTimeout(5000)
          note('start',{freshContext:contexts.length,storagePrompt:e.storagePrompt,dimensions:await e.page.evaluate(()=>[innerWidth,innerHeight])})
          return e
        }
        const open=async(src,first)=>{
          note('Open SVG',{src})
          await e.open(src,first)
          await e.page.waitForTimeout(420)
          await e.settle()
        }
        const download=async(file,button)=>{
          note('download',{file,button})
          const ready=e.page.waitForEvent('download',{timeout:7000}).catch(()=>null)
          if(button.startsWith('#tool_save')) await act('#main_button')
          await act(button)
          const dl=await ready
          if(!dl)throw Error('Download did not start for '+button)
          const dest=path.join(d,file)
          await dl.saveAs(dest)
          downloads.push({file,suggested:dl.suggestedFilename(),bytes:fs.statSync(dest).size})
          await e.page.waitForTimeout(370)
          return dest
        }
        const save=(file,button='#tool_save_as')=>download(file,button)
        const act=async(selector,opts={})=>{note('activate',{selector,opts});await e.act(selector,opts);await e.settle()}
        const touchPoint=async(x,y)=>{
          note('point',{x,y,target:await e.page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.outerHTML.slice(0,180),[x,y])})
          if(size[0]<600) await e.page.touchscreen.tap(x,y)
          else await e.page.mouse.click(x,y)
          await e.settle()
        }
        const key=async(k)=>{note('key',{k});await e.page.keyboard.press(k);await e.settle()}
        const state=async(label,image=false)=>{
          const p=e.page
          await e.settle()
          const a={...await snapshot(p),...await p.evaluate(()=>{
            const input=document.querySelector('input#text')
            const rect=el=>{const b=el.getBBox();return [b.x,b.y,b.width,b.height]}
            const active=document.activeElement
            return {
              focus:[active.id,active.nodeName,active.matches(':focus-visible')],
              controls:['tool_undo','tool_redo'].map(id=>{const el=document.getElementById(id);return [id,el.tabIndex,el.getAttribute('aria-disabled'),el.getAttribute('class')]}),
              input:input&&[input.value,input.selectionStart,input.selectionEnd],
              text:[...document.querySelectorAll('#svgcontent text')].map(t=>({id:t.id,txt:t.textContent,xml:t.outerHTML,rect:rect(t)})),
              paletteName:document.querySelector('#palette-list')?.selectedOptions[0]?.textContent,
              swatches:[...document.querySelectorAll('#palette-swatches button')].map(n=>n.textContent),
              multi:document.querySelector('#palette-multi')?.getAttribute('aria-pressed'),
              scope:document.querySelector('#palette-scope')?.innerText
            }
          })}
          note('observe',{label,...a})
          if(image)await shoot(label)
          return a
        }
        try{
          await run({start,open,save,download,act,touchPoint,key,state,check,shoot,note,d,size,args,fixtures,path,fs})
        }catch(err){
          report.error=String(err.stack||err)
          console.log('INTERRUPTED',id,report.error.slice(0,450))
          try {await state('first-interruption',true)}catch{}
        } finally {
          for(const c of contexts) await c.close().catch(()=>{})
          write(path.join(d,'journal.json'),report)
          const row={id,count:checks.length,failed:checks.filter(c=>!c.ok).map(c=>c.what),error:report.error,errors:errors.length,files:downloads.length}
          console.log('FINISHED',id,row.count,row.failed.length,row.errors,row.files)
          out.push(row)
          write(path.join(dir,'summary.json'),out)
        }
      }
    }
    await Promise.all([processOne(),processOne(),processOne()])
  }finally{await browser.close()}
}
module.exports={table,sites,screens,fixtures}

