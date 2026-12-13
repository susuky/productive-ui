const {run}=require('./serve.cjs')
const assert=require('node:assert/strict'),fs=require('fs')
const dir='output/'+process.argv[2]
fs.mkdirSync(dir,{recursive:true})
const {auditInterface}=require('../guide/scripts/audit-interface.mjs')
run(async(b,url)=>{
 const p=await b.newPage({viewport:{width:320,height:568}})
 p.setDefaultTimeout(3200)
 const item=(id,n,unit='個',name='椒,鹽"醬',variant='甜味')=>({itemId:id,name,variant,quantity:n,unit})
 const user={
   id:'weekend-loaf',title:'夏日甜椒醬佐雞肉與南瓜仁全麥麵包',
   servings:2,ingredients:[item('w1',0.1),item('w1',0.2),item('w1',1.5,'g'),item('w2',2),item('fruit',3.375,'ml','奇異果','綠色果汁')]
 }
 const file=v=>({name:'family.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))})
 await p.goto(url)
 await p.locator('#recipes').setInputFiles([file(user)])
 await p.locator('.add').first().click()
 await p.locator('.active input').fill('3')
 const download=async(action,name)=>{
  const promise=p.waitForEvent('download')
  await p.locator('[data-do='+action+']').first().click()
  const req=await promise
  await req.saveAs(dir+'/'+name)
  return fs.readFileSync(dir+'/'+name,'utf8')
 }
 const csv=await download('csv','quoted.csv')
 assert.deepEqual(csv.trim().split('\r\n'),[
  'itemId,name,variant,quantity,unit',
  'w1,"椒,鹽""醬",甜味,0.45,個',
  'w1,"椒,鹽""醬",甜味,2.25,g',
  'w2,"椒,鹽""醬",甜味,3,個',
  'fruit,奇異果,綠色果汁,5.0625,ml'
 ])
 assert.equal(await p.locator('.names small').count(),2)
 console.log('PASS custom recipe, repeated lines, duplicate labels, different IDs and units, quoted CSV, fractional counts')
 await p.screenshot({path:dir+'/custom.png'})
 assert.deepEqual(JSON.parse(await download('original','custom.json')),user)
 await p.reload()
 await p.locator('.active input').fill('0')
 assert.equal(await p.locator('.warning').isVisible(),true)
 await p.locator('.active input').press('Tab')
 assert.equal(await p.locator('.active input').inputValue(),'3')
 await p.locator('.active input').fill('0.5')
 await p.reload()
 assert.equal(await p.locator('.active input').inputValue(),'0.5')
 console.log('PASS invalid zero corrected, half serving persisted, custom original unchanged')
 await p.locator('.remove').click()
 await p.reload()
 await p.locator('[data-do=undo]').click()
 assert.equal(await p.locator('.active input').inputValue(),'0.5')
 console.log('PASS removal of only recipe then reload and undo restored quantity')
 await p.locator('#workspace').setInputFiles('output/cold1/work.json')
 await p.locator('[data-do=replace]').click()
 assert.equal(await p.locator('.active input').inputValue(),'8')
 console.log('PASS restored actual work exported by cold offline test')
 const audit=[]
 for(const width of [320,365,366,390,480,481,640,800,801,820,960,961,1000,1100,1101,1280,1440]){
   await p.setViewportSize({width,height:600})
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   const a=await p.evaluate(auditInterface)
   const overlaps=await p.evaluate(()=>[...document.querySelectorAll('.planned,.choice')].filter(x=>x.clientWidth).filter(row=>{
    const r=row.querySelector('.dish-title').getBoundingClientRect(),s=row.querySelector('.original').getBoundingClientRect()
    return r.bottom>s.top+1
   }).length)
   if(a.findings.length||overlaps)console.log('layout',width,a.findings.slice(0,2),overlaps)
   audit.push({width,a,overlaps})
   assert.equal(await p.locator('.active input').inputValue(),'8')
 }
 fs.writeFileSync(dir+'/sweep.json',JSON.stringify(audit,null,2))
 console.log('Width sweep',audit.length,'issues',audit.reduce((n,x)=>n+x.a.findings.length+x.overlaps,0))
 await p.context().close()
})
