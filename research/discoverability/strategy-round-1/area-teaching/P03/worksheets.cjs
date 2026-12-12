// Reproduce separate worksheets using the app's own question and solution buttons.
const {chromium}=require('playwright')
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
;(async()=>{
  const browser=await chromium.launch({args:['--disable-gpu']})
  try{
    const page=await browser.newPage()
    await page.goto(process.env.URL)
    await page.evaluate(()=>document.fonts.ready)
    for(const [i,shape] of ['parallelogram','triangle','trapezoid'].entries()){
      await page.selectOption('#task',String(i))
      for(const kind of ['question','solution']){
        await page.click('#print')
        await page.click('#'+kind)
        const file=i?shape+'-'+kind+'.pdf':kind+'.pdf'
        const path=(i?process.env.DIR:'checks')+'/'+file
        await page.pdf({path,format:'A4',preferCSSPageSize:true,printBackground:true})
        const final=process.env.DIR+'/'+file
        const read=f=>execFileSync('pdftotext',['-layout',f,'-'],{encoding:'utf8'})
        if(!i)console.log(file,'Original matched fresh text',read(path).replace(/\s+/g,' ')===read(final).replace(/\s+/g,' '))
        fs.writeFileSync('checks/'+file+'.txt',read(final))
        console.log(file,execFileSync('pdfinfo',[final],{encoding:'utf8'}).split('\n').filter(x=>x.startsWith('Pages')||x.startsWith('Page size')),read(final).slice(-370))
      }
    }
  }finally{await browser.close()}
})()
