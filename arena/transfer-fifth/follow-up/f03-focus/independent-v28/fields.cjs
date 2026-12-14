const {run}=require('./lab.cjs')
const data=[
['rect_width','43.275','Enter'],['rect_height','54.625px','Tab'],['selected_x','-3.25mm','blur'],['selected_y','0.47cm','Enter'],['rect_width','0.54in','Tab'],['rect_height','32.5pt','Enter'],['selected_x','1.75pc','Enter'],['selected_y','6.25%','Tab'],['rect_width','23.75%','blur'],['rect_height','16.5%','Enter'],
['rect_rx','3.95','Enter'],['rect_rx','2.75px','Tab'],['rect_rx','1.6mm','blur'],['rect_rx','0.17cm','Enter'],['rect_rx','.08in','Tab'],['rect_rx','8.5pt','Enter'],['rect_rx','0.8pc','Enter'],['rect_rx','3.25%','Tab'],
['rect_rx','0.23','ArrowDown'],['rect_rx','999.7px','upButton'],['rect_rx','2.65mm','ArrowUp'],['rect_rx','0.75pc','downButton'],['rect_width','0.46','ArrowDown'],['rect_width','0.12mm','downButton'],['rect_width','0.33px','Enter'],['rect_width','-3.5','Enter'],['rect_width','0','Tab'],['rect_width','46.32','ArrowUp'],['rect_height','12.5mm','upButton'],['selected_x','-6.9','ArrowDown'],['selected_y','-11.5px','upButton'],['selected_x','0','Tab'],['selected_y','9','Enter'],['rect_width','58.3','Escape'],['angle','27.4','Enter'],['angle','178.3','ArrowUp'],['angle','-179.6','downButton']]
const start=async(h,id,val,method)=>{let {act,k,log,loc,p}=h;let field='#'+id+' input';await act(field);await k.press('Control+a');if(method===0)await k.type(val);else if(method===1)await k.insertText(val);else{await k.type(val);await k.press('Control+a');await k.press('Control+c');await k.press('Backspace');await k.press('Control+v')}}
const perform=async(h,entries,base)=>{let {w,open,obj,p,act,loc,k,log,save,undo,redo,shot}=h;await open();if(base){await act('#main_button');await act('#tool_editor_prefs');console.log(w,await loc('#base_unit').evaluate(x=>x.outerHTML.slice(0,550)));await p.selectOption('#base_unit',base);await act('#tool_prefs_save')}
await obj('cedar');await log('initial');let ix=0
for(let [id,val,action] of entries){let method=ix%3,label=ix+' '+id+' '+val+' '+action+' '+['keys','insert','clipboard'][method];if(!(await loc('#'+id).isVisible()))await obj('cedar');await start(h,id,val,method);let read=()=>loc('#'+id+' input').inputValue({timeout:300}).catch(()=>null);let draft=await read();if(action==='blur')await obj('fern');else if(action.endsWith('Button'))await act('#'+id+' #'+action);else await k.press(action)
let after=await log(label,{id,val,action,draft,display:await read(),method});if([6,17,18,24,36].includes(ix))await shot('ix'+ix)
if(after.history[0]>h.logs.at(-2).history[0]){await undo();await log('undo '+ix);await redo();await log('redo '+ix)}
if([9,17,23,34,36].includes(ix)||base&&ix===entries.length-1)await save('ix'+ix)
if(action==='blur'||!after.selected.includes('cedar'))await obj('cedar')
ix++}
await save('last',false)}
module.exports={start,perform,data}
if(require.main===module)run(async(go,w)=>{await go('fields',h=>perform(h,data));await go('fields-mm',h=>perform(h,[['rect_rx','1.7','Enter'],['rect_rx','4.3px','Tab'],['rect_rx','0.2cm','blur'],['rect_rx','0.09in','ArrowUp'],['rect_width','14.17','Enter']],'mm'))
for(let ix of [9,17,23,34,36])await go('fresh-'+ix,async({open,log,obj,k,save})=>{await open('fields-'+w+'-ix'+ix+'.svg');await log('reopen');await obj('fern');await k.press('ArrowRight');await log('continue');await save('continued')})})
