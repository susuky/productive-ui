const {run,open,shot,wait,sizes,fs,path,rev,out}=require('./common.cjs')
const rows=[]
const map={Brief:"blob/main/docs/apps/court-score/TASK.md",Source:"tree/main/docs/apps/court-score",Checks:"blob/main/docs/apps/court-score/evidence.md",License:"blob/main/docs/apps/court-score/LICENSE"}
const github='https://github.com/susuky/productive-ui/'
run('work',async({root,newpage,base})=>{
 async function check(size){
  const id=size.join("x"), p=await newpage(size), row={id,external:[],history:[]}
  const card=p.getByRole('article').filter({hasText:"Court Score"})
  const summary=card.locator("summary")
  const isOpen=()=>summary.evaluate(s=>s.parentElement.open)
  const link=name=>card.getByRole('link',{name:name+' for Court Score'})
  const h=card.getByRole('heading'), app=card.getByRole("link",{name:/Court Score Open app/}).locator("span").first()
  const tapAt=async l=>{const r=await l.boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await wait(140)}
  const geom=l=>l.evaluate(e=>{
    const a=e.closest('a')||e, {x,y,width:w,height:h}=e.getBoundingClientRect()
    const tests=[.15,.50,.85].flatMap(i=>[.15,.50,.85].map(j=>a.contains(document.elementFromPoint(x+i*w,y+j*h))))
    return {text:e.innerText,x,y,w,h,b:y+h,r:x+w,visible:x>=0&&y>=0&&x+w<=innerWidth+.5&&y+h<=innerHeight+.5,hits:tests.filter(Boolean).length,href:a.getAttribute("href")}
  })
  async function menu(){
   if(await isOpen()){await p.keyboard.press('Escape');await wait(110)}
   await p.evaluate(()=>document.fonts.ready)
   await summary.evaluate(e=>e.scrollIntoView({block:"end",behavior:"instant"}))
   await p.evaluate(()=>Promise.all(Array.from(document.images).filter(i=>i.getBoundingClientRect().top<innerHeight).map(i=>i.decode().catch(()=>{}))))
   await wait(260)
   await summary.evaluate(e=>e.scrollIntoView({block:"end",behavior:"instant"}))
   await wait(260)
   const b=await geom(summary);(row.menuStarts??=[]).push(b)
   if(Math.abs(b.b-size[1])>=1||b.hits!==9)throw Error('Files not at requested bottom scroll position '+b.b)
   if(!row.before){row.before=await geom(summary);await shot(p,id+'-before')}
   await tapAt(summary);await link('Sample').waitFor();await wait(130)
  }
  async function nav(loc,url,key){
    if(key==='sample'){
      const [download]=await Promise.all([p.waitForEvent("download"),tapAt(loc)])
      row.sample={url:download.url().replace(base,''),file:download.suggestedFilename()}
      const file=path.join(root,id+'-'+row.sample.file)
      await download.saveAs(file)
      const content=JSON.parse(fs.readFileSync(file,'utf8'))
      row.sample.fields=Object.keys(content)
      row.sample.bytes=fs.statSync(file).size
      await shot(p,id+'-download')
      return
    }
    const [response]=await Promise.all([p.waitForResponse(r=>r.url()===base+url&&r.request().isNavigationRequest()),tapAt(loc)])
    await p.waitForLoadState('load');await wait(220)
    row[key]={url:p.url().replace(base,''),status:response.status(),title:await p.title()}
    row[key].screen=(await p.locator('body').innerText()).slice(0,270)
    await shot(p,id+'-'+key)
    await p.goBack();await card.waitFor();await p.waitForLoadState('load');await wait(520)
  }
  const report=async action=>row.history.push({action,url:p.url().replace(base,''),q:await p.getByRole("searchbox").inputValue(),type:await p.getByRole("combobox").first().inputValue(),count:await p.getByRole('article').count()})
  try{
   await p.route("https://github.com/**",async r=>{
    row.external.push(r.request().url());await r.fulfill({status:204})
   })
   await open(p,'/work/');await p.evaluate(()=>document.fonts.ready)
   await menu()
   row.items=await Promise.all(["Brief","Sample","Source","Checks","License"].map(k=>geom(link(k))))
   row.title=await geom(h);row.openApp=await geom(app);row.after=await geom(summary)
   row.overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   row.gapToTitle=Math.min(row.title.y,row.openApp.y)-Math.max(...row.items.map(i=>i.b))
   row.geometry=Math.abs(row.before.b-size[1])<1&&row.overflow===0&&[...row.items,row.title,row.openApp,row.after].every(e=>e.hits===9&&e.visible)&&row.gapToTitle>0&&row.items.slice(1).every((v,i)=>v.y>=row.items[i].b)
   await shot(p,id+'-open')
   await p.keyboard.press('Escape');await wait(170)
   row.escape={closed:!(await isOpen()),focus:await summary.evaluate(e=>document.activeElement===e)}
   await summary.focus();await p.keyboard.press('Enter');await pageWait()
   await p.keyboard.press('Tab');row.keyboardFirst=await p.evaluate(()=>document.activeElement.innerText);await p.keyboard.press('Escape');await pageWait()
   row.keyboard={closed:!(await isOpen()),focus:await summary.evaluate(e=>document.activeElement===e)}
   await shot(p,id+'-escape')
   for(let k of Object.keys(map)){await menu();await tapAt(link(k))}
   row.routed=Object.values(map).every(s=>row.external.includes(github+s))
   await menu();await nav(link('Sample'),'/apps/court-score/match.json','sample')
   await menu();await nav(h,'/apps/court-score/','titleTap')
   await menu();await nav(app,'/apps/court-score/','openAppTap')
   await p.getByRole('searchbox').fill("court");await wait(450);await report("search")
   await p.getByRole('combobox').first().selectOption({label:"Use now"});await wait(280);await report("filter")
   await p.getByRole("searchbox").evaluate(e=>e.blur())
   await shot(p,id+'-filtered',true)
   if(await card.count()){
     await h.tap();await p.waitForURL('**/apps/court-score/');await wait(180)
     await p.goBack();await card.waitFor();await wait(230);await report("back from product")
     await p.goForward();await p.waitForURL('**/apps/court-score/');await wait(100)
     await p.goBack();await card.waitFor();await wait(230);await report("forward then back")
     await p.reload();await card.waitFor();await wait(150);await report("reload")
   }
   row.pass=row.geometry&&row.routed&&row.keyboard.closed&&row.escape.closed&&row.sample.url==="/apps/court-score/match.json"&&row.sample.file==="match.json"&&row.sample.bytes>0&&[row.titleTap,row.openAppTap].every(o=>o.status===200)&&row.history.length===5&&row.history.slice(1).every(o=>o.count===1&&o.q==='court'&&o.type==='browser')
  }catch(e){row.error=e.message;await shot(p,id+'-stop');out(id+'-stop.txt',await p.locator('body').ariaSnapshot())}
  finally{await p.context().close();rows.push(row);out('result.json',{rev,rows});console.log(id,row.pass,row.error?.slice(0,350))}
  function pageWait(){return wait(140)}
 }
 await Promise.all(sizes.slice(0,4).map(check))
})
