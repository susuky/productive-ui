const {chromium,ids,idsMap,open,read,dir,node,fs,path,example,url}=require('./graph.cjs')
const graph=example.replace('Intake','Book desk').replace('Publish','Sent').replace('  intake -> check_west;', '  intake -> check_west;\n  check_west -> gate_7 [label="batch 5"];')
const changed=graph.replace('batch 5','batch 8').replace('Sent','Finished').replace('  check_west -> records;', '  check_west -> records;\n  gate_7 -> publish;')
const style={Y25:'#menu',Y31:'#tools',Y18:'#export-menu',Y24:'#menu'}
async function run(browser,id,mode){
 const initial=url+'?engine=circo'+(mode==='raw'?'&raw=':'#')+encodeURIComponent(graph)
 const dest=path.join(dir,id+'-'+mode),record={id,mode,initial,steps:[],errors:[],tokens:null,cost:null}
 let p,q
 const take=async (label,page=p)=>{const s=await read(page);record.steps.push([label,s]);return s}
 const attempt=async (name,fn)=>{try{await fn()}catch(e){record.errors.push([name,e.message.slice(0,500)])}}
 try{
 p=await open(browser,id,1366,850,initial)
 await p.waitForTimeout(120)
 const observed=await take('native entry')
 if(!observed.editor.includes('Book desk')){console.log(id,mode,'native entry ignored');return}
 await p.tap(node(p,"check_west").locator('text').first())
 await p.tap('#note');await p.keyboard.insertText('blue\nreturn 9')
 await take("note")
 await attempt('zoom',async()=>{
 await p.tap('#zoom-in,#plus');await p.tap('#zoom-in,#plus')
 await take('zoom')
 })
 await attempt('pan',async()=>{
 const bb=await p.locator('#review svg').first().boundingBox()
 if(!bb)throw Error("no preview viewport")
 const x=bb.x+bb.width*.45,y=bb.y+bb.height*.2
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-45,y+30,{steps:8});await p.mouse.up();await take('pan')
 })
 await p.view('dot')
 await p.tap('#editor');await p.keyboard.press("Control+Home");await p.keyboard.press("ArrowDown");await p.keyboard.press("Shift+End")
 await take('cursor')
 if(await p.locator('#'+idsMap[id][1]).isVisible())await p.tap('#'+idsMap[id][1])
 await take('diagram')
 await p.view('dot');await take('return')
 await p.tap('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText(changed)
 await take('change')
 await p.tap('#share')
 const link=await p.locator('#shareurl').inputValue();record.link=link
 await take('immediate share');await p.keyboard.press('Escape')
 q=await open(browser,id,390,780,link)
 await take('open share mobile',q)
 await p.view('diagram')
 await p.waitForTimeout(500);await take('rendered')
 async function reveal(s){if(!await p.locator(s).isVisible())await p.tap(style[id])}
 for(const format of ['svg','json','plain','svg']){
 await attempt(format,async()=>{
 await reveal('#format select')
 await p.locator('#format select').selectOption({label:format})
 await p.waitForTimeout(400)
 const state=await take('format '+format)
 await reveal('#download')
 const [download]=await Promise.all([p.waitForEvent('download'),p.tap('#download')])
 const file=dest+'-'+format+'-'+record.steps.length+'.txt';await download.saveAs(file)
 const raw=fs.readFileSync(file,'utf8')
 const metadata={file:path.basename(file),suggested:download.suggestedFilename(),isCurrent:raw.includes('batch 8')&&raw.includes('Finished'),hasNote:raw.includes('return 9')}
 record.steps.push(['file '+format,metadata])
 })
 }
 await p.keyboard.press("Escape")
 await take('back from format')
 await p.reload();await p.locator('g.node').first().waitFor({state:'attached'});await take('refresh native')
 }catch(e){record.errors.push(['route',e.message]);if(p)await p.shot(mode+'-error')}
 finally{fs.writeFileSync(dest+'.json',JSON.stringify(record,null,1));await p?.context().close();await q?.context().close();console.log(id,mode,record.steps.map(([k,s])=>s.editor?(k+'='+[s.editor.includes('Finished')?'new':s.editor.includes('Book desk')?'mine':'other',s.note?.length,s.engine,s.edges.length,s.selection?.length].join('/')):s.isCurrent).join(' '),record.errors.map(e=>[e[0],e[1].slice(0,90)]))}
}
;(async()=>{const b=await chromium.launch({args:['--disable-gpu']});try{for(const id of ids)await Promise.all(['raw','fragment'].map(m=>run(b,id,m)))}finally{await b.close()}})()
