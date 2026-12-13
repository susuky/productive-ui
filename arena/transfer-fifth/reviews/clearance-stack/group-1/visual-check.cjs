const fs = require('fs'),path = require('path'), {pathToFileURL}=require('url'), {chromium}=require('playwright'),{execFileSync}=require('child_process')
;(async()=>{
process.chdir(__dirname)
const b=await chromium.launch({executablePath:process.env.CHROME || '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true})
const reports=[]
for(const alias of ['Z05','Z06','Z13','Z32']){
 for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
  const dir='../../visual/'+alias+'/'+width+'x'+height
  const states=JSON.parse(fs.readFileSync(dir+'/observed.json')).states
  const sheet=alias+'-'+width+'.png'
  execFileSync('montage',[...fs.readdirSync(dir).filter(x=>x.endsWith('.png')).sort().map(x=>dir+'/'+x),'-tile',width===1440?'2x3':'3x2','-background','#929aaa','-geometry',width===1440?'900x563+3+3':'+3+3',sheet])
  const ctx=await b.newContext({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,locale:'en-US',offline:true})
  const p=await ctx.newPage();await p.goto(pathToFileURL(path.resolve('../../'+alias+'/index.html')).href)
  await p.waitForTimeout(180)
  const entry=await p.evaluate(()=>({w:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,visible:[...document.querySelectorAll('h1,h2,h3,button,input,select,summary')].flatMap(el=>{const {x,y,width:w,height:h}=el.getBoundingClientRect(),s=getComputedStyle(el);return w>0&&h>0&&y<innerHeight?[{text:el.getAttribute('aria-label')||el.title||el.value||el.innerText,bounds:[x,y,w,h].map(Math.round),font:s.fontSize}]:[]})}))
  reports.push({alias,width,height,entry,states:states.map(s=>[s.state,s.fields?.filter(v=>v.focused)])})
  console.log(alias,width,entry.w,entry.scrollWidth,entry.scrollHeight,entry.visible.length,entry.visible.filter(x=>x.bounds[2]<32||x.bounds[3]<32).length,states.map(s=>s.state).join(),states[2].fields?.filter(v=>v.focused))
  await ctx.close()
 }
}
fs.writeFileSync('layout.json',JSON.stringify(reports,null,2))
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
