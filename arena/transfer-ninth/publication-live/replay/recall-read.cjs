const {chromium}=require('playwright'),fs=require('fs'),AxeBuilder=require('@axe-core/playwright').default
const {OUT}=process.env
function measure(){let a=document.querySelector('.meaning'),b=document.querySelector('.sheet'),s=getComputedStyle(a),bg=getComputedStyle(b).backgroundColor,fg=s.color
 const cols=s=>s.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number)
 const lum=v=>v.map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
 const opacity=+s.opacity, mix=cols(fg).map((n,i)=>n*opacity+(1-opacity)*cols(bg)[i])
 const l=[lum(mix),lum(cols(bg))].sort((a,b)=>a-b)
 return {text:a.innerText,bg,fg,font:s.fontSize,visibility:s.visibility,opacity,transform:s.transform,ratio:(l[1]+.05)/(l[0]+.05),animation:a.getAnimations().map(x=>[x.animationName,x.playState,x.effect.getTiming().duration,x.currentTime])}}
;(async()=>{const b=await chromium.launch(),data=[];try{
for(const reducedMotion of ['no-preference','reduce']){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion}),p=await c.newPage();p.setDefaultTimeout(6500)
const activate=x=>p.locator('[data-action="'+x+'"]:visible').first().tap()
await p.goto('http://127.0.0.1:39426/apps/recall/');await activate('sample')
for(let i=0;i<3;i++){await activate('reveal');await activate('known')}
await activate('reveal');await p.reload();await p.evaluate(()=>document.fonts.ready)
const before=await p.evaluate(measure)
await p.locator('.meaning').evaluateAll(nodes=>Promise.all(nodes.flatMap(n=>n.getAnimations().map(x=>x.finished))))
const after=await p.evaluate(measure);const a=await new AxeBuilder({page:p}).analyze()
const later=await p.evaluate(measure);const entry={reducedMotion,before,after,later,axeViolations:a.violations.map(x=>x.id),contrastPass:a.passes.find(x=>x.id==='color-contrast')?.nodes.filter(n=>n.target.toString().includes('meaning')).map(n=>[n.target,n.any[0]?.data])}
console.log(JSON.stringify(entry));data.push(entry);await c.close()
}
}finally{await b.close();fs.writeFileSync(OUT+'/recall-observed.json',JSON.stringify(data,null,2)+'\n')}})()
