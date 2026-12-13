globalThis.commitEdit=async(s,stage)=>{
 const {name,page,phone,alias}=s
 if(phone&&alias==='V11')await btn(s,'儲存變更')
 else if(phone&&alias==='V17')await btn(s,'套用修正')
 else {await page.keyboard.press('Enter');await pause(100);log({name,action:'Enter',stage,focused:await focusInfo(s)})}
 await snap(s,stage+'-immediate')
}
globalThis.edit=async(s,id,value,stage)=>{await startEdit(s,id,value,stage);await commitEdit(s,stage)}
await batch(()=>true,s=>commitEdit(s,'short'))
await pause(3200)
await batch(()=>true,async s=>{await snap(s,'active')})
