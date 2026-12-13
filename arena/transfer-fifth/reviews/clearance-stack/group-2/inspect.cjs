const {chromium}=require("playwright"),path=require("path"),fs=require('fs'),{pathToFileURL}=require('url');
const root=path.resolve(__dirname,'../..');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true});
 let views=[]
 try{
 for(const alias of ['Z18','Z33','Z22','Z21']) for(const [width,height] of [[1440,900],[390,640],[320,480]]) {
  const f=path.join(root,'visual',alias,width+'x'+height);
  const observed=JSON.parse(fs.readFileSync(path.join(f,'observed.json'),'utf-8'));
  const p=await b.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,locale:"en-US",offline:true});
  await p.goto(pathToFileURL(path.join(root,alias,'index.html')).href);
  await p.waitForTimeout(150)
  let reading=await p.evaluate(()=>({title:document.title,w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,text:document.body.innerText,firstScreen:[...document.querySelectorAll('button,h1,h2,h3,strong,output,svg text')].filter(n=>n.getBoundingClientRect().y<innerHeight&&n.getBoundingClientRect().width>0).map(n=>[n.ariaLabel||n.textContent.trim(),Math.round(n.getBoundingClientRect().y),getComputedStyle(n).fontSize])}))
  console.log(alias,width,reading.w,reading.h,reading.title,reading.firstScreen.filter(row=>/0\.115|0\.200|0\.305|Dimensions|Contributors|contributors/.test(row[0])),observed.states.map(q=>q.state))
  views.push({alias,width,height,reading,supplied:observed.states.map(q=>({state:q.state,scroll:q.scroll,focus:q.fields.filter(r=>r.focused)}))})
  await p.close()
 }
 fs.writeFileSync(path.join(__dirname,'reading.json'),JSON.stringify(views,null,2))
 } finally {await b.close()}
})()
