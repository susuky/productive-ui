const {test,file,save}=require('./local.cjs'),fs=require('node:fs'),path=require('node:path')
const prefix=process.argv[2]||'cross'
test(path.resolve(__dirname,'../reviewed-v1/site'),async({start})=>{
 const events=[],sizes=[[1440,900],[320,480],[390,640]]
 const read=n=>JSON.parse(fs.readFileSync(file(n),'utf8'))
 for (const [i,[w,h]] of sizes.entries()){
   const id=prefix+'-'+w, [ww,hh]=sizes[(i+1)%3], item={w,ww,at:new Date(),checks:{},exception:[],errors:[],files:[]}
   let p,ctx,act,press,btn,note
   const open=async(...params)=>{ctx=await start(...params);p=ctx.p;act=ctx.act;press=ctx.press;btn=name=>p.getByRole('button',{name,exact:true});note=()=>p.getByRole('textbox',{name:'Note for Check · check_west',exact:true})}
   const done=async()=>{item.errors.push(...ctx.errors);await ctx.env.close()}
   const tool=async a=>{if(!await a.isVisible())await act(btn('More tools'));await act(a)}
   const fetch=async(n,a)=>{const [d]=await Promise.all([p.waitForEvent('download'),tool(a)]);let fn=id+'-'+n+'-'+d.suggestedFilename();if(fs.existsSync(file(fn)))throw Error(fn);await d.saveAs(file(fn));item.files.push(fn);return fn}
   const record=async n=>read(await fetch(n,btn('Save review')))
   const check=(k,o)=>{item.checks[k]=!!o}
   const wait=()=>p.waitForTimeout(390)
   await open(w,h)
   try {
    await act(btn('Check · check_west'))
    item.text='Bay '+w+' — 西側\nShift 2, remove 1%\nE & W <gate>'
    await note().fill(item.text)
    await p.getByRole('combobox',{name:'Layout engine'}).selectOption('neato');await wait()
    const root=p.getByRole('group',{name:'Dependency graph'}),target=btn('Check · check_west')
    const box=await root.boundingBox(),x=Math.round(box.x+box.width*.28),y=Math.round(box.y+box.height*.38)
    const before=await target.boundingBox()
    if(w===1440){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+43,y+15,{steps:8});await p.mouse.up()}
    else {
      const c=await ctx.env.newCDPSession(p)
      const input=(type,touchPoints)=>c.send('Input.dispatchTouchEvent',{type,touchPoints})
      await input('touchStart',[{x,y}])
      for(let j=1;j<=8;j++)await input('touchMove',[{x:x+j*5,y:y+j*2}])
      await input('touchEnd',[]);await c.detach()
    }
    await wait()
    const after=await target.boundingBox()
    item.pan={x:after.x-before.x,y:after.y-before.y}
    check('drag changes viewport',Math.abs(item.pan.x)>8)
    await act(btn('Fit graph'))
    const initial=await record('prior')
    if(w<500)await act(btn('DOT'))
    await act(btn('Find in DOT'));await p.keyboard.type('quartz_'+w,{delay:25});await wait()
    const search=p.getByRole('textbox',{name:'Search for'})
    item.empty={query:await search.inputValue(),message:(await ctx.body()).match(/\d+ of \d+/)?.[0]}
    await ctx.shot(id+'-empty')
    await press('Escape')
    if(w<500)await act(btn('Diagram'))
    const afterSearch=await record('empty')
    check('empty search and source preserved',item.empty.query==='quartz_'+w&&item.empty.message==='0 of 0'&&afterSearch.dot===initial.dot&&initial.notes.check_west===item.text&&afterSearch.notes.check_west===item.text)
    await tool(btn('Share'))
    const url=await p.getByRole('textbox',{name:'Review link'}).inputValue()
    await done()
    await open(ww,hh,url)
    const second=await record('cross-open')
    check('multiline on other device',await note().inputValue()===item.text&&second.selected==='check_west'&&second.engine==='neato'&&second.dot===initial.dot&&second.notes.check_west===item.text)
    await ctx.shot(id+'-on-'+ww)
    await note().fill(item.text+'\n再查一次')
    const revision=await record('continued')
    check('recipient revises',revision.notes.check_west===item.text+'\n再查一次'&&revision.dot===initial.dot)
    await done()
    await open(w,h)
    const op=btn(w===1440?'Open':'Open review')
    await tool(op);await act(btn('Original Graphviz example'));await wait()
    const original=await record('original-example')
    item.originalFirstLine=original.dot.split('\n')[0]
    check('original graph distinct',original.dot!==initial.dot&&original.dot.length>10&&await p.getByRole('group',{name:'Dependency graph'}).isVisible())
    await ctx.shot(id+'-example')
    await tool(op);await act(btn('Dependencies'));await wait()
    check('return to dependency example',(await record('dependencies')).dot===initial.dot)
    const fmt=p.getByRole('combobox',{name:'Output format'})
    for(let f of ['plain','xdot','ps']){
     if(!await fmt.isVisible())await act(btn('More tools'))
     await fmt.selectOption(f);await wait()
     const raw=await fetch(f,p.getByRole('link',{name:'Download',exact:true}))
     const txt=fs.readFileSync(file(raw),'utf8')
     check('format '+f,f==='ps'?txt.startsWith('%!PS'):f==='plain'?txt.startsWith('graph ')&&txt.includes('edge intake check_west')&&txt.includes('stop'):txt.includes('xdotversion')&&txt.includes('check_west'))
    }
   }catch(e){item.exception.push(String(e.stack));await ctx.shot(id+'-exception').catch(()=>{})}
   await done().catch(()=>{});events.push(item);console.log(id,item.checks,item.pan,item.empty,item.exception[0]?.slice(0,220),item.errors)
 }
 save(prefix+'.json',events)
})
