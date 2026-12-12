const {chromium}=require('playwright')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 try {
 const p=await b.newPage()
 p.setDefaultTimeout(8000)
 const url='https://plutado.github.io/vtt-studio/'
 let resp=await p.goto(url)
 await p.getByText('Open captions',{exact:true}).waitFor()
 await p.context().setOffline(true)
 await p.locator('input[type=file][accept*="vtt"]').setInputFiles(process.env.APP+'/sundown.vtt')
 await p.getByLabel('Start time',{exact:true}).nth(1).waitFor()
 const input=async(name,text)=>{const f=p.getByLabel(name,{exact:true}).nth(1);console.log(name, await f.inputValue());await f.fill(text);await f.press('Tab')}
 console.log(new Date(),resp.status(),url)
 await input('Start time','0:03.200')
 await input('End time','0:05.700')
 await input('Cue text','聽到第二聲。\nA higher note follows.')
 const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Export VTT'}).click()])
 await d.saveAs('observations/plutado-sundown.vtt')
 console.log(d.suggestedFilename(),fs.readFileSync('observations/plutado-sundown.vtt','utf8'))
 }finally{await b.close()}
})()
