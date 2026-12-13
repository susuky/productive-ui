const heading=p=>p.locator('#tools_top').innerText().then(s=>s.trim().split('\n')[0])
const save=async(e,path)=>{
 const {p,act,settle,write,controls}=e
 await act('#main_button')
 const download=p.waitForEvent('download',{timeout:4800}).catch(()=>null)
 await act('#tool_save_as')
 await p.waitForTimeout(120)
 const pending=await p.evaluate(()=>document.body.innerText.slice(-240))
 const hit=await download
 if(!hit){await p.screenshot({path:path+'.stop.png'});write('modal',pending,(await controls()).filter(t=>t[0]==='BUTTON'||t[0].includes('DIALOG')));throw Error('No save download '+path)}
 await hit.saveAs(path);await settle()
 return hit.suggestedFilename()
}
module.exports={heading,save}
