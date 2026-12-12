const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict')
const {URL:entry,APP}=process.env
const stage=process.argv[2],dir='observations/'+stage
const read=f=>fs.readFileSync(f,'utf8')
const get=async(p,button,file)=>{
 const [download]=await Promise.all([p.waitForEvent('download'),button.click()])
 await download.saveAs(file);return download.suggestedFilename()
}
async function player(b,path,file){
 const page=await b.newPage()
 await page.goto('about:blank')
 const data=await page.evaluate(async ([media,track])=>{
   const video=document.createElement('video'),sub=document.createElement('track')
   video.src='data:video/webm;base64,'+media
   video.muted=true;sub.kind='subtitles';sub.src=URL.createObjectURL(new Blob([track],{type:'text/vtt'}))
   video.append(sub);document.body.append(video)
   const loaded=new Promise((res,rej)=>{sub.onload=()=>res();sub.onerror=()=>rej(Error('track'))})
   sub.track.mode='showing'
   await Promise.all([loaded,new Promise(res=>video.onloadedmetadata=res)])
   const active=async t=>{video.currentTime=t;await new Promise(res=>video.onseeked=res);return Array.from(sub.track.activeCues,x=>x.id)}
   return {duration:video.duration,cues:Array.from(sub.track.cues,c=>({id:c.id,start:c.startTime,end:c.endTime,text:c.text,line:c.line,align:c.align})),at3150:await active(3.15),at3250:await active(3.25),at5650:await active(5.65),at5750:await active(5.75)}
 },[fs.readFileSync(path).toString('base64'),read(file)])
 await page.close()
 return data
}
;(async()=>{
const b=await chromium.launch({headless:true,args:['--disable-gpu']})
try{
 const log={at:new Date(),browser:b.version(),entry}
 for(const [width,height] of [[1440,900],[320,568]]){
  const mobile=width===320,ctx=await b.newContext({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
  const p=await ctx.newPage();p.setDefaultTimeout(5500)
  const res=await p.goto(entry),save=dir+'-'+width
  const obs=log[width]={status:res.status(),title:await p.title(),initial:await p.locator('body').innerText(),links:await p.locator('a:visible').evaluateAll(xs=>xs.map(x=>[x.innerText,x.href]))}
  const snap=async id=>{await p.screenshot({path:save+'-'+id+'.jpg',quality:80,fullPage:true});return p.evaluate(()=>({width:document.body.scrollWidth,buttons:[...document.querySelectorAll('button:enabled')].filter(e=>e.offsetWidth).map(e=>[e.innerText,e.getBoundingClientRect().bottom])}))}
  const demo=p.locator('.cover')
  obs.welcome=await snap('welcome')
  obs.tryButton=await demo.boundingBox()
  if(mobile)await demo.tap();else await demo.click()
  await p.locator('#play:enabled').waitFor()
  obs.cue=await p.locator('#number').innerText()
  obs.before=await p.locator('#start').inputValue()
  obs.editor=await snap('editor')
  if(mobile)await p.locator('#later').tap();else await p.keyboard.press(']')
  obs.after=await p.locator('#start').inputValue()
  await p.locator('#caption').fill('聽到第二聲。\nA higher note follows.')
  const file=save+'.vtt'
  obs.export=await get(p,p.locator('#export'),file)
  assert.equal(read(file),read(APP+'/timed.vtt'))
  obs.independent=await player(b,APP+'/sundown.webm',file)
  assert.deepEqual(obs.independent.at3250,['02'])
  assert.deepEqual(obs.independent.at5650,['02'])
  assert.deepEqual(obs.independent.at3150,[])
  assert.deepEqual(obs.independent.at5750,[])
  await ctx.close()
 }
 const nojs=await b.newPage({javaScriptEnabled:false})
 await nojs.goto(entry);log.nojs=await nojs.locator('body').innerText()
 const p=await b.newPage();await p.goto(entry)
 await p.locator('#vtt').setInputFiles('observations/position.vtt')
 await p.locator('#later').click({timeout:5000})
 await get(p,p.locator('#export'),dir+'-position.vtt')
 log.position=await player(b,APP+'/sundown.webm',dir+'-position.vtt')
 fs.writeFileSync(dir+'-observed.json',JSON.stringify(log,null,2))
 console.log(log[320].initial,log[320].tryButton,log[320].independent,log.position)
}finally{await b.close()}
})()
