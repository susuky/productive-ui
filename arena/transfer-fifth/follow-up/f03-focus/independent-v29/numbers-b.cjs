const {main,save,file,open,upstream,actfield,drive,z,y,Y}=require('./suite-b.cjs')
const cases=[
 ['selected_x','21.75px','Enter'],['selected_y','9.6mm','Tab'],['rect_width','1.47cm','click'],['rect_height','.34in','Enter'],['selected_x','18.3pt','Tab'],['rect_width','3.76pc','Enter'],['rect_height','13.5%','click'],['rect_width','23.25%','Tab'],['selected_x','-3.25','ArrowDown'],['selected_x','-2.45px','up'],['selected_x','0','Enter'],['rect_width','17.625','ArrowUp'],['rect_height','8.12mm','down'],['rect_width','-9.2','Enter'],['rect_width','.425','ArrowDown'],['rect_width','.14mm','down'],['rect_width','57.25','Enter'],['rect_height','0.225','Tab'],['rect_height','27.625','Enter'],['angle','14.35','Enter'],['angle','0','Enter'],['opacity','99.45','ArrowUp'],['opacity','99.72','up'],['opacity','0.24','down'],['opacity','100','Enter'],['rect_width','44.75pt','Escape'],['selected_x','22.5','Enter']
]
const rounding=[['rect_rx','6.15','Enter'],['rect_rx','3.15px','Tab'],['rect_rx','1.09mm','click'],['rect_rx','0.154cm','Enter'],['rect_rx','.087in','Tab'],['rect_rx','3.78pt','click'],['rect_rx','0.35pc','ArrowUp'],['rect_rx','2.6%','down'],['rect_rx','1.27mm','up'],['rect_rx','.23','ArrowDown'],['rect_rx','.13mm','down'],['rect_rx','4.75','Enter']]
const historic=[['rect_width','28.35','ArrowUp'],['rect_height','8.12mm','down'],['rect_rx','1.09mm','Enter'],['selected_x','-3.25','ArrowDown'],['angle','14.35','Enter']]
const clip=async(a,val)=>{let tab=await a.c.newPage();await tab.goto('data:text/html,<textarea autofocus></textarea>');await tab.locator('textarea').click();await tab.keyboard.type(val);await tab.keyboard.press('Control+a');await tab.keyboard.press('Control+c');await tab.close();await a.page.bringToFront()}
const box=async a=>{if(!(await a.state()).sel.includes('boxIris')){let b=await a.page.locator('#boxIris').boundingBox();if(b?.width>0&&b?.height>0)await a.on('#boxIris',.5,.5)}}
const numbers=async (a,scenarios,old=false)=>{
 await open(a);await box(a);await a.mark('before')
 for(let [i,[id,value,commit]] of scenarios.entries()){
 let label=i+'-'+id,mode=old?'type':['type','insert','paste'][i%3]
 try{
 await box(a)
 if(mode==='paste')await clip(a,value)
 let before=await a.state();await actfield(a,id,value,commit,mode)
 let result=await a.mark(label,{id,value,commit,mode,shown:await a.page.locator('#'+id+' input').first().inputValue()},[0,5,8,13,15,19].includes(i))
 if(result.history[0]!==before.history[0]){
 await a.act('#tool_undo');await a.mark(label+'-undo');await a.act('#tool_redo');await a.mark(label+'-redo')
 }
 if(!old&&commit!=='Escape'){let name=await a.svg('step'+i);await a.mark(label+'-download',{name})}
 }catch(e){await a.mark(label+'-blocked',{error:e.stack.slice(0,550)},true);console.log(a.prefix,label,e.message.slice(0,42));await a.key('Escape');if(i>0&&!(await a.state()).shapes.boxIris)break}
 }
 await a.mark('export',{name:await a.svg('measure')})
}
async function ids(a){
 await open(a);await a.act('#boxIris')
 for(let [id,value,commit] of [['elem_id','arcIris','Enter'],['elem_id','StarLake89','Tab'],['elem_id','StarLake90','Enter'],['elem_class','luna-seven','Enter'],['elem_class','dawn-eleven','Tab']]){
 let before=await a.mark(value+'-before')
 await a.act('#'+id+' input');await a.key('Control+a');await a.mark(value+'-select');await a.type(value);await a.key(commit)
 let after=await a.mark(value+'-done',{},true);if(after.history[0]>before.history[0]){
 await a.act('#tool_undo');await a.mark(value+'-undo');await a.act('#tool_redo');await a.mark(value+'-redo');let target=after.sel[0]||value
 if(!after.shapes[target])target=Object.keys(after.shapes).find(k=>k.startsWith('StarLake'))||'boxIris'
 await a.act('#'+target)
 }}
 await a.act('#arcIris');await a.key('ArrowLeft');await a.mark('arc-moving');await actfield(a,'selected_x','145.35','Tab');await a.act('#leafIris');await a.key('ArrowDown');await a.mark('group-down')
 await a.mark('export',{name:await a.svg('ids')})
}
module.exports={numbers,rounding,clip,box}
if(require.main===module)main(async(work,b,sizes)=>{for(let s of sizes){
 await work('ids',s,ids)
 await drive(work,s,'units',a=>numbers(a,cases),'measure')
 await drive(work,s,'round',a=>numbers(a,rounding),'measure')
 await work('original',s,a=>numbers(a,historic,true),{site:upstream})
 await work('base',s,async a=>{
 await a.act('#main_button');await a.act('#tool_editor_prefs');await a.page.locator('#base_unit').selectOption('mm');await a.act('#tool_prefs_save')
 await numbers(a,[['rect_rx','1.75','Enter'],['rect_rx','4.2px','Tab'],['rect_rx','1.67mm','click'],['rect_rx','.78mm','up'],['rect_rx','.23mm','ArrowDown'],['rect_rx','1.75','Enter']])})
 for(let group of ['units','round','base'])await work('reopen-'+group,s,async a=>{
 let files=require('fs').readdirSync(require('path').dirname(file('foo'))).filter(n=>n.startsWith(s[0]+'-'+group+'-step')&&n.endsWith('.svg')).sort((a,b)=>parseInt(a.split('step')[1])-parseInt(b.split('step')[1]))
 for(let n of files){await a.open(n);await a.mark(n);await a.act('#tool_select')}
 if(files.length){await a.act('#boxIris');await a.key('ArrowRight');await a.mark('continued');await a.mark('again',{name:await a.svg('final')})}
 })
}})
