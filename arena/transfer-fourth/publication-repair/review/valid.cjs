const {base,study,launch,shot,links,info,save}=require("./visit.cjs")
const fs=require('node:fs')
function fixture(w){
 const points=[[170,460],[448,460],[730,460],[170,140],[448,140],[730,140]].map(([x,y],i)=>({id:'test-'+(i+1),name:['石榴','文旦','菱角','李子','香蕉','金棗'][i],x:x+0.25,y:y+0.875,note:'前班交接 '+(i+1)+'，第2區',done:i%2===1}))
 return {format:'map-rounds/v1',venue:'海風展館',points,selectedId:'test-2',view:{center:[300,450],zoom:w<500?-2:0,layer:'平面圖'}}
}
async function openFile(p,path){
 const choose=p.waitForEvent('filechooser')
 await p.locator('#import').click()
 await (await choose).setFiles(path)
}
module.exports={fixture,openFile}
if(require.main===module)launch(async(visit,browser)=>{
 const e=require('./evening.json');console.log(e.attendees.length,e.filters,e.selectedId,e.attendees.find(a=>a.id===e.selectedId),e.undo)
 await Promise.all([["r11",390],["r12-corrected",320],["r12-corrected",1440]].map(async ([run,w])=>{
  const p=await visit(base+"candidates/transfer4-"+run+"/index.html",w); const isMap=run.includes("r12")
  const file=isMap?"valid-six-"+w+".json":"evening.json"
  if(isMap)save(file,fixture(w))
  await openFile(p,file)
  await p.waitForTimeout(350)
  console.log("initial",w,(await p.locator("body").innerText()).slice(0,650))
  if(await p.locator("#replace").isVisible())await p.locator("#replace").click()
  await p.waitForTimeout(360)
  if(!isMap)return;console.log("ready",w,(await p.locator("body").innerText()).slice(0,550),await p.locator(".leaflet-marker-icon,#map,button:visible").evaluateAll(els=>els.filter(e=>e.className.includes("marker")||e.getAttribute("aria-label")?.includes("編輯")).map(e=>[e.id,e.className,e.innerText.slice(0,25),e.title,e.getAttribute("aria-label"),[e.getBoundingClientRect().x,e.getBoundingClientRect().y,e.offsetWidth,e.offsetHeight]])))
  await shot(p,"valid-"+w)
 }))
})
