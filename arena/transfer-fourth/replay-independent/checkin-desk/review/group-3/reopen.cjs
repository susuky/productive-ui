const {fs,delay}=require('./common.cjs')
const {drive}=require('./drive.cjs')
async function reopen(old,label){
  const {ctx,alias,size,width,height,mobile}=old
  const base=new URL(old.url).origin
  old.log('close-tab')
  await old.p.close()
    const p=await ctx.newPage()
    const dir=label+'/'+alias+'/'+width+'x'+height
    fs.mkdirSync(dir,{recursive:true})
    const log=(action,data={})=>fs.appendFileSync(dir+'/actions.jsonl',JSON.stringify({at:new Date().toISOString(),action,...data})+'\n')
    log('start',{alias,size})
    p.setDefaultTimeout(2800)
    p.on('dialog',async d=>{log('dialog',{kind:d.type(),message:d.message()});await d.accept()})
    p.on('pageerror',err=>log('pageerror',{message:err.message}))
    const settle=async(ms=320)=>{await p.evaluate(()=>document.fonts.ready);await delay(ms);await p.evaluate(()=>document.fonts.ready)}
    const state=async()=>p.evaluate(()=>{
      const n=document.activeElement,has=n&&n!==document.body
      return {scroll:[window.scrollX,window.scrollY],extent:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],focus:has?{role:n.getAttribute('role')||n.tagName,text:n.innerText?.trim().slice(0,65),placeholder:n.placeholder,value:n.type==='file'?undefined:n.value,checked:n.checked,box:[n.getBoundingClientRect().x,n.getBoundingClientRect().y,n.getBoundingClientRect().width,n.getBoundingClientRect().height].map(Math.round)}:null}
    })
    const dump=async(name,display=false)=>{
      const ui=await p.locator('body').ariaSnapshot()
      const s=await state()
      fs.writeFileSync(dir+'/'+name+'.txt',JSON.stringify(s)+'\n'+ui+'\n--- visible ---\n'+await p.locator('body').innerText())
      if(display)console.log(alias,name,JSON.stringify(s),'\n'+ui)
      return ui
    }
    const shot=async(name,display=false)=>{
      await settle()
      await p.screenshot({path:dir+'/'+name+'.png'})
      log('screenshot',{name,...await state()})
      return dump(name,display)
    }
    const url=base+'/'+alias+'/index.html'
    await p.goto(url)
    await settle()
    return drive({p,ctx,alias,size,mobile,dir,log,settle,state,dump,shot,url,width,height})
   }

module.exports={reopen}
