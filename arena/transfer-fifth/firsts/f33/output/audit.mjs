import {browser,startup} from './common.mjs'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {measureWorkspace} from '../guide/scripts/measure-workspace.mjs'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'
const version=process.argv[2]||'a1'
const write=(file,data)=>fs.writeFile('output/'+version+'-'+file+'.json',JSON.stringify(data))
try{
for(const [w,h] of [[320,480],[390,640],[1280,800]]){
 const {p,context,act,open,docTap,snap}=await startup(w,h,w<600)
 const audit=async(root,label,axe=true)=>{
  const base=await p.evaluate(auditInterface,{root,minTextPx:12,targetPx:24})
  const results=axe?await new AxeBuilder({page:p}).include(root).analyze():null
  await write(label+'-'+w,{root,base,results})
  console.log(w,label,JSON.stringify(base.findings).slice(0,320),results?.violations.map(v=>v.id+': '+v.nodes[0].html.slice(0,120)),results?.incomplete.map(v=>v.id))
 }
 await open()
 await docTap(77,78)
 await audit('#palettes_toggle','entry')
 await act('#palettes_toggle')
 await act('#palette_new')
 await p.locator('#palette_name').fill('Sun & tide')
 await act('#palette_capture')
 await act('#palette_add')
 await p.getByLabel('HEX color 2').fill('#2C3879')
 await snap(version+'-draft')
 await audit('#palette_dialog','draft')
 if(w===320) for(const includeRoot of [true,false]){
   const info=await p.evaluate(enlargeText,{factor:2,includeRoot})
   const save=await p.evaluate(measureWorkspace,{workspace:'#palette_save'})
   await write('draft-2x-'+includeRoot,{info,save})
   await snap(version+'-draft-2x-'+includeRoot)
   console.log('2x draft',includeRoot,save.workspace)
   await audit('#palette_dialog','draft-2x-'+includeRoot+'-base',false)
   await p.evaluate(restoreText)
 }
 await act('#palette_save')
 await act('#palette_colors button:last-child')
 await snap(version+'-colors')
 await audit('#palettes_panel','colors')
 if(w===320) for (const includeRoot of [true,false]){
   const info=await p.evaluate(enlargeText,{factor:2,includeRoot})
   const toggle=await p.evaluate(measureWorkspace,{workspace:'#palettes_toggle'})
   await write('panel-2x-'+includeRoot,{info,toggle})
   await snap(version+'-panel-2x-'+includeRoot)
   console.log('2x panel',includeRoot,toggle.workspace)
   await audit('#palettes_panel','panel-2x-'+includeRoot+'-base',false)
   await p.evaluate(restoreText)
 }
 console.log(w,'geometry',await p.evaluate(()=>['#svgcontent','#palettes_panel','#workarea','#palette_colors button'].map(s=>{const {top,bottom,left,right}=document.querySelector(s).getBoundingClientRect();return [s,top,bottom,left,right]})))
 await context.close()
}
}finally{await browser.close()}
