const run=require('./common.cjs')
const {strict:assert}=require('node:assert')
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const tag=process.argv[2]||'edge'
const base=JSON.parse(fs.readFileSync('input/inputs/breakwater.json','utf8'))
run([[1440,900],[390,640],[320,480]],async(p,w,go)=>{
 const loc=s=>p.locator(s)
 const phone=w<800
 const tab=async name=>phone?go('[data-tab='+name+']'):null
 const shot=async label=>p.screenshot({path:'output/'+tag+'-'+w+'-'+label+'.png',animations:'disabled'})
 const dims=async stage=>{
 const result=await p.evaluate(()=>({
 width:innerWidth,
 scroll:document.documentElement.scrollWidth,
 clipped:[...document.querySelectorAll('body *')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2&&!['MAIN','CANVAS'].includes(el.tagName)).map(el=>[el.tagName,el.id,el.className,el.clientWidth,el.scrollWidth])
 }))
 console.log(stage,JSON.stringify(result))
 }
 const upload=async data=>{
  await loc('#file').setInputFiles({name:'card.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))})
 }
 await go('#plans')
 for(const file of ['{',{...base,schema:'reed-warp/2'},{...base,repeat:0},{...base,pieces:2.5},{...base,stripes:[]},{...base,stripes:[{yarn:'T11',ends:-1}]},{...base,stripes:[{yarn:'I09',ends:1.5}]}]){
  await upload(file)
  await loc('#failure').waitFor({state:'visible'})
  console.log(await loc('#failure').textContent())
  assert.equal(await loc('#name').textContent(),'Breakwater')
  await go('#close')
  await go('#plans')
 }
 const longName='Garden cloth for Maren & Shelley — changing from one Indigo lot to another'
 const plan={...base,name:longName,endsPerCm:7.5,repeat:5,pieces:3,clothCm:75,gapCm:2.75,takeUpPct:12,loomCm:30.5,
 stripes:[{yarn:'I07',ends:10},{yarn:'I07',ends:20},{yarn:'I09',ends:12},{yarn:'M15',ends:30},{yarn:'S08',ends:20},{yarn:'F04',ends:800},{yarn:'C01',ends:14},{yarn:'R03',ends:4}]}
 await upload(plan)
 await loc('#modal').waitFor({state:'hidden'})
 await dims('Large numbers')
 await tab('stock')
 await dims('Stock')
 
 console.log('summary',await loc('#summary').textContent())
 await go('#sheet')
 await dims('Sheet')
 
 assert.match(await loc('.paper').textContent(),/288 cm/)
 if(!phone){
   await p.pdf({path:'output/'+tag+'-sheet.pdf',format:'A4',printBackground:true})
   const t=execFileSync('pdftotext',['-layout','output/'+tag+'-sheet.pdf','-']).toString()
   console.log('Sheet pages',t.split('\f').length-1)
   for(const token of ['I07','I09','288 cm','4550','432.00','172.80','202.00','100.80'])assert.ok(t.includes(token),'PDF '+token)
 }
 await go('#close')
 await tab('stripes')
 await go('#add')
 await loc('#newCount').fill('13')
 await go('[data-code=F04]')
 await go('#append')
 assert.equal(await loc('#list li').count(),9)
 console.log('Added last lot')
 await go('#undo')
 await go('#single')
 const initialBox=await loc('#warp').boundingBox()
 console.log('Initial target',await p.evaluate(({x,y,width,height})=>[scrollY,document.elementFromPoint(x+.025*width,y+height*.5)?.outerHTML.slice(0,80)],initialBox))
 assert.equal(await p.evaluate(({x,y,width,height})=>document.elementFromPoint(x+.025*width,y+height*.5)?.id,initialBox),'warp')
 const b=await loc('#warp').boundingBox()
 const x=b.x+b.width*0.025,y=b.y+b.height/2
 if(y>=0){
  if(phone)await p.touchscreen.tap(x,y)
  else await p.mouse.click(x,y)
  console.log('Second adjacent lot',await loc('#previewLabel').textContent())
  assert.match(await loc('#previewLabel').textContent(),/02 · I07 · 20 ends/)
  if(w===390)await shot('adjacent')
 }
 const item=loc('#ends0')
 await item.focus()
 await p.keyboard.press('Control+a')
 await p.keyboard.type('1.5')
 await p.keyboard.press('Tab')
 console.log('Original 10 after invalid typed value:',await item.inputValue())
 assert.equal(await item.inputValue(),'10')
 console.log('Edge tests completed',w)
})
