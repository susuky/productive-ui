const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const {chromium}=require('../app/node_modules/playwright')
async function run(){
 const b=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 try {
  const p=await b.newPage()
  for(const w of [320,390,1366]){
   const points=[]
   for(const phase of ['selected','fill','undo','redo']){
    const input=await fs.readFile('output/'+w+'-check-'+phase+'.jpg')
    const result=await p.evaluate(async data=>{
     const src=new Image()
     src.src='data:image/jpeg;base64,'+data
     await src.decode()
     const canvas=document.createElement('canvas')
     canvas.width=src.width
     canvas.height=src.height
     const ctx=canvas.getContext('2d')
     ctx.drawImage(src,0,0)
     const x=Math.round((src.width-70)/2)+55-105
     const y=Math.round((src.height-(src.width>950?59:103)-50)/2)+(src.width>950?59:103)-80
     return [[80,75],[117,76],[90,110]].map(([dx,dy])=>Array.from(ctx.getImageData(x+dx,y+dy,1,1).data).slice(0,3))
    },input.toString('base64'))
    console.log(w,phase,JSON.stringify(result))
    points.push(result)
   }
   const close=(a,b)=>a.every((n,i)=>Math.abs(n-b[i])<24)
   for(const [idx,[main,jib,hull]] of points.entries()){
    assert(close(main,idx%2?[66,88,195]:[229,93,79]))
    assert(close(jib,idx%2?[66,88,195]:[255,254,245]))
    assert(close(hull,[243,182,68]))
   }
   console.log(w,'PASS visible pixels on both sails and unchanged hull')
  }
 }finally {await b.close()}
}
run()
