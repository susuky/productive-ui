const {fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}=require('./common.cjs')
function ui(p,v,f=''){
 const mobile=p.viewportSize().width<500
 const btn=(name)=>p.getByRole('button',{name})
 const trace=[], record=(act,value)=>{trace.push({act,value,at:new Date().toISOString()});if(f)save(f+'-trace',trace)}
 p.on('dialog',async d=>{record('confirm',d.message());await d.accept()})
 const act=async(loc,what='enter')=>{
   if(typeof loc=='string'||loc instanceof RegExp)loc=btn(loc)
   if(await loc.count()!=1)throw new Error('匹配 '+await loc.count()+' '+loc)
   if(mobile){record('tap',String(loc));await loc.tap()}
   else {let n=0;while(!await loc.and(p.locator(':focus')).count()&&n<85){await p.keyboard.press('Tab');n++}
    if(n===85)throw new Error('Tab 無法到達 '+loc)
    record('Tab×'+n+' '+what,String(loc));if(what==='enter')await p.keyboard.press('Enter')
   }
   await p.waitForTimeout(80)
 }
 const upload=async(loc,files)=>{const wait=p.waitForEvent('filechooser',{timeout:6000}).catch(e=>null);await act(loc);const chooser=await wait;if(!chooser)throw new Error('無檔案選擇');record('upload',files);await chooser.setFiles(files);await settle(p,320)}
 const read=async()=>await p.locator('body').ariaSnapshot()
 const recipes=async(files=input)=>await upload(/^(匯入食譜|選擇食譜)/,files)
 return {act,btn,read,recipes,upload,record,trace}
}
module.exports={ui}
if(require.main===module)run(async b=>{for(const v of products){for(const size of [sizes[0],sizes[4]]){const p=await open(b,v,size);const u=ui(p,v)
try{await u.recipes()}catch(e){console.log(String(e))}
console.log(v.alias,size,await u.read());await p.context().close()}}})
