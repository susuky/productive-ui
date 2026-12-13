const {test,file,save}=require('./local.cjs'),fs=require('node:fs'),path=require('node:path')
const label=process.argv[2]||'handoff'
test(path.resolve(__dirname,'../reviewed-v1/site'),async ({start,browser,url})=>{
 const rows=[]
 for (const [w,h] of [[1440,900],[390,640],[320,480]]){
 const tag=label+'-'+w,row={w,h,at:new Date(),files:[],shots:[],errors:[],checks:{}}, input='candidate-'+w+'-final-graph-review.json'
 const read=n=>JSON.parse(fs.readFileSync(file(n),'utf8')), src=read(input).dot
 row.original=input
 const graph=src.match(/digraph (\w+)/)[1]
 const check=(name,v)=>row.checks[name]=!!v
 let ctx,p,btn,bx,note,act,press,region
 const open=async(resource='')=>{
   ctx=await start(w,h,resource);p=ctx.p;act=ctx.act;press=ctx.press
   btn=name=>p.getByRole('button',{name,exact:true})
   bx=name=>p.getByRole('combobox',{name,exact:true})
   note=side=>p.getByRole('textbox',{name:'Note for Gate · '+side,exact:true})
   region=p.getByRole('region',{name:'Node review'})
 }
 const close=async()=>{row.errors.push(...ctx.errors);await ctx.env.close()}
 const snap=async n=>{await ctx.shot(tag+'-'+n);row.shots.push(tag+'-'+n+'.png')}
 const menus=async target=>{if(!await target.isVisible()&&w<500)await act(btn('More tools'))}
 const settle=async()=>await p.waitForTimeout(460)
 const filein=async f=>{
   let op=btn(w===1440?'Open':'Open review')
   await menus(op);await act(op)
   const uploader=btn('Review (.json) or Graphviz (.dot, .gv)')
   const [selected]=await Promise.all([p.waitForEvent('filechooser'),act(uploader)])
   await selected.setFiles(file(f));await settle()
 }
 const fetch=async(n,a)=>{
   await menus(a)
   const [d]=await Promise.all([p.waitForEvent('download'),act(a)])
   let fname=tag+'-'+n+'-'+d.suggestedFilename()
   if(fs.existsSync(file(fname)))throw Error('Already saved '+fname)
   await d.saveAs(file(fname));row.files.push(fname)
   return fname
 }
 const review=async(n)=>await fetch(n,btn('Save review'))
 const validate=async(n,bare=false)=>{
   const curr=read(await review(n))
   check(n+' same source and engine',curr.engine==='neato'&&curr.dot===src)
   check(n+' selection and notes',bare?Object.keys(curr.notes).length===0:curr.selected==='west'&&curr.notes.west===row.west&&curr.notes.east===row.east)
   if(!bare){
    check(n+' visible note and selection',await note('west').isVisible()&&(await note('west').inputValue())===row.west&&(await bx('Select node').inputValue())==='west')
    await snap(n)
    await act(btn('Gate · east'))
    check(n+' second note',await note('east').inputValue()===row.east)
   }
 }
 try {
   await open()
   await filein(input)
   await act(btn('Gate · west'))
   row.west='西口・'+graph+' / hold <17> & 22'
   row.east='東口・'+graph+' / cleared at 06:15'
   await note('west').fill(row.west)
   row.relationWest=await region.ariaSnapshot()
   check('west directions',row.relationWest.includes('Incoming 1')&&row.relationWest.includes('Outgoing 1')&&row.relationWest.indexOf('button "Pier"')<row.relationWest.indexOf('Outgoing 1')&&row.relationWest.includes('button "'+graph+' kiln"'))
   await act(btn('Pier'))
   row.relationPier=await region.ariaSnapshot()
   check('disambiguated children',row.relationPier.includes('Incoming 0')&&row.relationPier.includes('Outgoing 2')&&row.relationPier.includes('button "Gate east"')&&row.relationPier.includes('button "Gate west"'))
   await snap('siblings')
   await act(btn('Gate east'))
   check('east note empty',await note('east').inputValue()==='')
   await note('east').fill(row.east)
   row.relationEast=await region.ariaSnapshot()
   await act(btn('Sail'))
   row.relationSail=await region.ariaSnapshot()
   check('follow outgoing then incoming',row.relationEast.includes('button "Sail"')&&row.relationSail.includes('Incoming 2')&&row.relationSail.includes('Outgoing 0'))
   await bx('Select node').selectOption('west')
   check('independent note retained',await note('west').inputValue()===row.west)
   await bx('Layout engine').selectOption('neato');await settle()
   check('neato keeps notes',await note('west').inputValue()===row.west&&await bx('Layout engine').inputValue()==='neato')
   let graphButton=btn('Gate · west')
   let before=await graphButton.boundingBox();await act(btn('Zoom in'));await p.waitForTimeout(250)
   let after=await graphButton.boundingBox();await act(btn('Zoom out'));await act(btn('Fit graph'));await p.waitForTimeout(180)
   row.zoomWidth=[before.width,after.width,(await graphButton.boundingBox()).width]
   check('zoom and fit',row.zoomWidth[1]>row.zoomWidth[0]&&Math.abs(row.zoomWidth[0]-row.zoomWidth[2])<2)
   await snap('neato')
   row.saved=await review('annotated')
   const saved=read(row.saved)
   check('review fields',saved.dot===src&&saved.engine==='neato'&&saved.selected==='west'&&saved.notes.west===row.west&&saved.notes.east===row.east)
   await menus(btn('Share'));await act(btn('Share'))
   const link=async name=>p.getByRole('textbox',{name,exact:true}).inputValue()
   row.reviewURL=await link('Review link');row.graphURL=await link('Graph only')
   await snap('share')
   await act(btn('Close'))
   const dl=p.getByRole('link',{name:'Download',exact:true}),fmt=bx('Output format')
   const raw=p.getByRole('checkbox',{name:'Show raw output'})
   row.svg=await fetch('vector',dl)
   await menus(raw);await act(raw);await settle()
   if(w<500&&await btn('More tools').getAttribute('aria-expanded')==='true')await press('Escape')
   row.rawSVG=(await ctx.body()).includes('<svg')
   check('raw svg visible',row.rawSVG)
   await snap('xml')
   await menus(raw);if(await raw.isChecked())await act(raw)
   await menus(fmt);await fmt.selectOption('png');await settle()
   row.png=await fetch('raster',dl)
   await menus(fmt);await fmt.selectOption('json');await settle()
   if(w<500&&await btn('More tools').getAttribute('aria-expanded')==='true')await press('Escape')
   row.rawJSON=(await ctx.body()).includes('"directed": true')
   check('raw JSON visible',row.rawJSON)
   await snap('json')
   row.json=await fetch('graph-data',dl)
   if(w<500&&await btn('More tools').getAttribute('aria-expanded')==='true')await press('Escape')
   await act(btn('View diagram'));await settle()
   check('return to diagram',await graphButton.isVisible()&&await note('west').inputValue()===row.west)
   await close()
   await open();await filein(row.saved);await validate('file')
   await close()
   await open(row.reviewURL);await validate('review-url');await close()
   await open(row.graphURL);await validate('graph-url',true)
   await snap('graph-url')
 } catch(e){row.failure=String(e.stack);await snap('exception').catch(()=>{})}
 await close().catch(()=>{})
 console.log(tag,row.checks,row.failure?.slice(0,420),row.errors)
 save(tag+'.json',row);rows.push(row)
 }
 save(label+'.json',{version:browser.version(),rows})
})
