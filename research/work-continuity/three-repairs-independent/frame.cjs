const {run,open,show,shot,wait,sizes,options,fs,path,assert,rev}=require('./common.cjs')
const results=[]
const imageURL=file=>'data:image/png;base64,'+fs.readFileSync(file).toString('base64')
const original=imageURL('two.png')
run('frame',async({root,browser})=>{
 async function check(size,z){
  const id=(z?'zh':'en')+'-'+size.join('x'), phone=size[0]<600
  const ctx=await browser.newContext(options(size,z?'zh-TW':'en-US'))
  ctx.setDefaultTimeout(4000)
  const start='/studies/frame-studio/'+(z?'zh.html':''), row={id}, text=(a,b)=>z?b:a
  const job='Match '+(z?'晨霧':'Morning')+' '+id
  let p=await ctx.newPage()
  const btn=(a,b)=>p.getByRole('button',{name:text(a,b),exact:true})
  const act=l=>phone?l.tap():l.click()
  const picture=()=>p.getByRole('img').first()
  const inspect=async loc=>loc.evaluate(e=>{
    const {x,y,width:w,height:h}=e.getBoundingClientRect()
    return {x,y,w,h,inView:x>=0&&y>=0&&x+w<=innerWidth+1&&y+h<=innerHeight+1,hit:e.contains(document.elementFromPoint(x+w/2,y+h/2)),text:e.innerText,label:e.getAttribute('aria-label'),overflow:document.documentElement.scrollWidth-innerWidth}
  })
  async function photo(loc,file){
    const [f]=await Promise.all([p.waitForEvent("filechooser"),act(loc)])
    await f.setFiles(file)
    await p.getByText(file,{exact:true}).waitFor()
    await wait(160)
    return picture().evaluate((el,expected)=>({w:el.naturalWidth,h:el.naturalHeight,supplied:el.currentSrc===expected}),imageURL(file))
  }
  async function download(loc,suffix){
    const [f]=await Promise.all([p.waitForEvent("download"),act(loc)])
    const file=id+'-'+suffix+'-'+f.suggestedFilename()
    await f.saveAs(path.join(root,file)); return file
  }
  try{
    await open(p,start)
    await act(btn('New job','新接一件'))
    const icon=btn("Add original artwork","加入原始作品照片"), choose=btn("Choose image","選擇照片")
    await choose.waitFor();await p.evaluate(()=>document.fonts.ready);await wait(250)
    row.button=await inspect(choose);row.icon=await inspect(icon)
    await shot(p,id+'-blank')
    row.first=await photo(choose,'one.png')
    await shot(p,id+'-first')
    const replacement=p.getByRole("button",{name:/Replace|更換|替換/})
    row.second=await photo(replacement,'two.png')
    await shot(p,id+'-second')
    await p.getByRole('textbox',{name:text('Artwork title','作品名稱'),exact:true}).fill(job)
    await p.getByRole('textbox',{name:text('Customer','客人姓名'),exact:true}).fill('Mila')
    await p.getByRole('spinbutton').first().fill('30'); await p.getByRole('spinbutton').last().fill('40')
    await act(btn('Save job','儲存案件'));await wait(420)
    row.record=p.url().split('#').pop()
    await p.close();p=await ctx.newPage();await open(p,start)
    const listed=p.getByRole('button').filter({hasText:job});await listed.waitFor()
    await shot(p,id+'-list')
    await act(listed)
    await p.getByText('two.png',{exact:true}).waitFor();await wait(180)
    await shot(p,id+'-reopen',true)
    row.reopened=await picture().evaluate((el,expected)=>({w:el.naturalWidth,h:el.naturalHeight,supplied:el.currentSrc===expected}),original)
    row.overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    row.quote=await download(btn('Download quote','下載報價'),'quote')
    row.project=await download(btn('Job JSON','交接 JSON'),'project')
    const data=JSON.parse(fs.readFileSync(path.join(root,row.project),'utf8'))
    row.projectRecord=data.records.length===1 && data.records[0].photo.name==='two.png'&&data.records[0].photo.data===original&&data.records[0].title===job
    const quote=await ctx.newPage()
    await quote.goto(require('node:url').pathToFileURL(path.join(root,row.quote)).href)
    await shot(quote,id+'-rendered-quote',true)
    row.rendered=await quote.evaluate(({original,job})=>({supplied:Array.from(document.images).some(e=>e.naturalWidth===120&&e.naturalHeight===90&&e.currentSrc===original&&e.getBoundingClientRect().width>0),title:document.body.innerText.includes(job),total:document.body.innerText.includes('1,134')}),{original,job})
    row.complete=true
    row.pass=[row.icon,row.button].every(v=>v.hit&&v.inView&&v.overflow===0)&&[row.first,row.second,row.reopened,row.rendered].every(v=>v.supplied)&&row.overflow===0&&row.rendered.total&&row.rendered.title&&row.projectRecord
  }catch(e){row.error=e.message; await shot(p,id+'-stop'); {fs.writeFileSync(path.join(root,id+'-stop.txt'),await p.locator('body').ariaSnapshot())}}
  finally{await ctx.close();results.push(row);fs.writeFileSync(path.join(root,'result.json'),JSON.stringify({rev,results},null,2));console.log(id,row.complete||row.error.slice(0,175))}
 }
 for(let s of sizes)if(!process.env.ONE||s[1]===480)await Promise.all([check(s,0),check(s,1)])
})
