const run=require('./shared.cjs')
const fs=require('node:fs')
const example=JSON.parse(fs.readFileSync('input/cover.json','utf8'))
const fixture={
  id:'A,Ω "2"',name:'Bell "cap", α',
  dimensions:[
    {id:'x,1',name:'Washer',direction:-1,nominal:156,lower:-25,upper:11,unit:'µm'},
    {id:'x"2',name:'Washer',direction:1,nominal:0.160,lower:-0.021,upper:0.025,unit:'mm'},
    {id:'墊片',name:'M4, "steel"',direction:-1,nominal:0,lower:3,upper:4,unit:'µm'},
  ]
}
run(async(make,a)=>{
  let failures=0
  async function check(label,width,fn){
    const {page:p,errors}=await make(width,width<400?680:850)
    const hit=s=>width<400?p.tap(s):p.click(s)
    const action=k=>hit('[data-act="'+k+'"]:visible')
    const row=(i,k)=>'[data-row="'+i+'"] [data-key="'+k+'"]'
    const fill=(i,k,v)=>p.fill(row(i,k),String(v))
    const gap=async expected=>a.deepEqual(await p.locator('#metrics strong').allTextContents(),expected)
    const upload=async input=>{
      const event=p.waitForEvent('filechooser')
      await action('import')
      const chooser=await event
      await chooser.setFiles({name:'drawing.json',mimeType:'application/json',buffer:Buffer.from(typeof input==='string'?input:JSON.stringify(input))})
      await p.waitForFunction(()=>document.querySelector('#modal').open||document.querySelector('#toast').hidden===false)
    }
    const download=async (kind,file)=>{
      await action('export')
      const event=p.waitForEvent('download');await action(kind)
      const d=await event;await d.saveAs('output/'+file)
      const text=fs.readFileSync('output/'+file,'utf8')
      return kind==='csv'?text:JSON.parse(text)
    }
    const save=async name=>{
      await action('save');await p.fill('#prompt input',name)
      await hit('#prompt .primary')
    }
    const fit=async()=>a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)))
    try{
      await fn({p,hit,action,row,fill,gap,upload,download,save,fit})
      a.deepEqual(errors,[])
      console.log('PASS',label)
    }catch(e){
      failures++
      console.log('FAIL',label,e.stack)
      await p.screenshot({path:'output/fail-'+label+'.png',fullPage:true})
    }finally{await p.close()}
  }
  await check('drawing',1366,async({p,gap,hit,action,row,fill,download,fit})=>{
    await gap(['0.115','0.200','0.305'])
    a.deepEqual(await p.locator('.contribution b').allTextContents(),['0.075','0.070','0.035','0.010'])
    a.deepEqual(await download('json','drawing.json'),example)
    await hit('[data-unit="µm"]')
    await gap(['115','200','305'])
    for(const i of [0,1,2,3]){
      const unit=example.dimensions[i].unit
      const other=unit==='mm'?'µm':'mm'
      await p.selectOption(row(i,'unit'),other)
      for(const k of ['nominal','lower','upper']){
        a.equal(Number(await p.inputValue(row(i,k))),unit==='mm'?Math.round(example.dimensions[i][k]*1000):example.dimensions[i][k]/1000)
      }
      await gap(['115','200','305'])
      await p.selectOption(row(i,'unit'),unit)
    }
    a.deepEqual(await download('json','converted.json'),example)
    await fill(1,'upper','.145')
    await gap(['0','200','305'])
    a.match(await p.innerText('#condition'),/contact/i)
    await fill(1,'upper','.146')
    await gap(['-1','200','305'])
    await hit('[data-row="3"] [data-dir="-1"]')
    await gap(['-101','100','205'])
    await action('undo');await gap(['-1','200','305'])
    await p.keyboard.press('Control+z');await gap(['115','200','305'])
    await p.keyboard.press('Control+Shift+z');await gap(['-1','200','305'])
    await action('redo');await gap(['-101','100','205'])
    await fit()
  })
  await check('import-and-CSV',390,async({p,hit,gap,upload,download,fit})=>{
    await upload(fixture)
    await gap(['-0.032','0.004','0.051'])
    a.equal(await p.textContent('#name'),fixture.name)
    a.deepEqual(await p.locator('.contribution small').allTextContents(),['x"2','x,1'])
    a.deepEqual(await p.locator('.contribution b').allTextContents(),['0.046','0.036','0.001'])
    await p.screenshot({path:'output/duplicate390.png',fullPage:true})
    await fit()
    await hit('.contribution:first-child')
    a.equal(await p.evaluate(()=>document.activeElement.closest('.row').dataset.row),'1')
    a.deepEqual(await download('json','quoted.json'),fixture)
    await hit('[data-unit="µm"]')
    const csv=await download('csv','quoted.csv')
    a.equal(csv.split('\r\n')[0],'assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm')
    a.match(csv,/"M4, ""steel"""/)
    a.match(csv,/0.046,0.004,-0.032,0.051/)
    await p.reload()
    await gap(['-32','4','51'])
    await fit()
  })
  await check('versions',320,async({p,hit,action,gap,fill,upload,download,save,fit})=>{
    await save('As cut')
    await fill(2,'upper','75')
    await gap(['0.065','0.200','0.305'])
    await save('New washer')
    await fill(3,'nominal',80)
    await gap(['0.095','0.230','0.335'])
    await p.reload()
    await gap(['0.095','0.230','0.335'])
    await action('compare')
    a.equal(await p.textContent('#ref option:checked'),'New washer')
    a.match(await p.innerText('#diff'),/\+0.030/)
    await p.selectOption('#ref',{label:'As cut'})
    await p.selectOption('#against',{label:'New washer'})
    a.match(await p.innerText('#diff'),/-0.050/)
    a.match(await p.innerText('#diff'),/25 µm → 75 µm/)
    await fit()
    await p.screenshot({path:'output/compare320.png'})
    await hit('#restoreA')
    await gap(['0.115','0.200','0.305'])
    await action('undo')
    await gap(['0.095','0.230','0.335'])
    const exported=await download('archive','versions.json')
    a.equal(exported.versions.length,3)
    await p.evaluate(()=>localStorage.clear())
    await p.reload()
    await upload(exported)
    await gap(['0.095','0.230','0.335'])
    await action('compare')
    a.equal(await p.textContent('#ref option:checked'),'New washer')
    await fit()
  })
  await check('new-and-reopen',390,async({p,hit,action,gap,fill,row,fit})=>{
    await action('new')
    await p.fill('#prompt [name="name"]','First')
    await p.fill('#prompt [name="id"]','A1')
    await hit('#prompt .primary')
    await action('add')
    await gap(['0.000','0.000','0.000'])
    a.match(await p.innerText('#condition'),/Just touching/)
    await fill(0,'name','Sleeve')
    await fill(0,'nominal','1.05')
    await fill(0,'lower','0.015')
    await fill(0,'upper','0.020')
    await gap(['1.065','1.050','1.070'])
    await hit('[data-row="0"] [data-dir="-1"]')
    await gap(['-1.070','-1.050','-1.065'])
    a.match(await p.innerText('#condition'),/Interference/)
    await hit('[data-row="0"] .more')
    await action('copy')
    a.notEqual(await p.inputValue(row(0,'id')),await p.inputValue(row(1,'id')))
    await fill(1,'name','Thrust')
    await hit('[data-row="1"] .more')
    await action('up')
    a.equal(await p.inputValue(row(0,'name')),'Thrust')
    await hit('[data-row="1"] .more')
    await action('remove')
    await gap(['-1.070','-1.050','-1.065'])
    await action('undo')
    await gap(['-2.140','-2.100','-2.130'])
    await action('edit')
    await p.fill('#prompt [name="name"]','Final')
    await hit('#prompt .primary')
    await action('open')
    await hit('[data-act="activate"][data-index="1"]')
    await gap(['0.115','0.200','0.305'])
    await p.reload();await action('open');await hit('[data-act="activate"][data-index="0"]')
    await gap(['-2.140','-2.100','-2.130'])
    a.equal(await p.textContent('#name'),'Final')
    await fit()
  })
  await check('invalid',320,async({p,fill,gap,upload,action,fit})=>{
    for(const [i,k,v] of [[0,'nominal',-1],[1,'lower',0.04],[2,'lower',-401],[3,'upper',2.1],[1,'id','case'],[1,'name',''],[1,'upper','1.0001'],[0,'nominal','xyz']]){
      await fill(i,k,v)
      await gap(['—','—','—'])
      a.ok(await p.isDisabled('[data-act="export"]'))
      await fit();await action('undo');await gap(['0.115','0.200','0.305'])
    }
    for(const bad of ['{','{}',{...example,dimensions:[example.dimensions[0],example.dimensions[0]]},...['1',0,-2].map(direction=>({...example,dimensions:[{...example.dimensions[0],direction}]})),{...example,dimensions:[{...example.dimensions[0],unit:'inch'}]},{...example,dimensions:[{...example.dimensions[0],nominal:null}]}]){
      await upload(bad)
      await p.waitForSelector('#modal[open]')
      a.equal(await p.textContent('#dialogTitle'),'Import failed')
      await fit();await p.keyboard.press('Escape')
      await gap(['0.115','0.200','0.305'])
    }
  })
  await check('cancel-and-ties',1366,async({p,gap,upload,action,fill})=>{
    const a1={id:'zero',name:'Exact contact',dimensions:[
      {id:'1',name:'Part',direction:1,nominal:.3,lower:0,upper:0,unit:'mm'},
      {id:'2',name:'Part',direction:-1,nominal:.2,lower:0,upper:0,unit:'mm'},
      {id:'3',name:'Part',direction:-1,nominal:100,lower:0,upper:0,unit:'µm'}]}
    await upload(a1);await gap(['0.000','0.000','0.000'])
    a.match(await p.innerText('#condition'),/Just touching/)
    a.deepEqual(await p.locator('.contribution em').allTextContents(),['0%','0%','0%'])
    await fill(0,'upper','.013');await fill(1,'upper','.013')
    await gap(['-0.013','0.000','0.013'])
    a.deepEqual(await p.locator('.contribution em').allTextContents(),['50%','50%','0%'])
    await action('undo');await fill(0,'lower','-.003')
    a.equal(await p.isDisabled('[data-act="redo"]'),true)
  })
  if(failures)process.exitCode=1
})
