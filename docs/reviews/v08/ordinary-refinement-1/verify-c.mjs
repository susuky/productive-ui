import {chromium} from 'playwright';
import fs from 'node:fs/promises';
const out='docs/reviews/v08/ordinary-refinement-1';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true}),rows=[],errors=[];
const url='http://127.0.0.1:5840/studies/current-input/';
const snap=async(p,name)=>{await p.screenshot({path:out+'/'+name+'.png'});return name+'.png'};
const box=async(p,s)=>p.locator(s).first().evaluate(e=>{let r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right,scrollHeight:e.scrollHeight,clientHeight:e.clientHeight}});
const state=async p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')));
for(const phase of ['before','after'])for(const[w,h]of [[1440,900],[390,664],[320,568],[390,400]]){
 const c=await browser.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage();p.on('pageerror',e=>errors.push({phase,w,h,error:String(e)}));
 await p.goto(url+'continuation/'+(phase==='after'?'refinement-1/':'')+'app/',{waitUntil:'networkidle'});
 const r={phase,viewport:[w,h],entry:await snap(p,'mend-'+phase+'-'+w+'x'+h+'-entry'),lastSession:await box(p,'[data-id=s6]')};
 await p.locator('[data-edit=s4]').click();
 r.editor=await snap(p,'mend-'+phase+'-'+w+'x'+h+'-editor');
 r.lastVolunteer=await box(p,'.vol-option:last-child');r.formBody=await box(p,'#editor .form-body');
 if(phase==='after'){await p.locator('#edit-session-name').click();r.titleFocused=await p.locator('#title').evaluate(e=>document.activeElement===e);r.titleField=await box(p,'#title');await p.locator('#title').fill('Chairs and a careful second look');}
 else await p.locator('#session-details summary').click();
 await p.locator('#notes').fill('Keep the oak stool for 13:15. Draft: brass screws are in the blue tin.');
 await p.locator('#cancel-edit').click();
 r.savedBeforeReopen=await state(p);
 await p.locator('[data-edit=s4]').click();r.notesAfterClose=await p.locator('#notes').inputValue();
 if(phase==='after'){
  await p.locator('#close-editor').click();await p.reload();await p.locator('[data-edit=s4]').click();
  r.notesAfterReload=await p.locator('#notes').inputValue();r.titleAfterReload=await p.locator('#title').inputValue();
  await p.locator('#session-form button[type=submit]').click();r.savedAfter=await state(p);await p.locator('#undo').click();r.undoAfter=await state(p);
 }else await p.locator('#close-editor').click();
 await p.locator('[data-id=s1] [data-overlap-person]').click();await p.locator('[name=keep-session][value=s2]').check();
 r.coverOptions=await p.locator('#cover-s1 option').allTextContents();r.coverBefore=await snap(p,'mend-'+phase+'-'+w+'x'+h+'-cover');
 await p.locator('#cover-s1').selectOption('p2');
 r.context=await p.locator('#overlap-context').textContent();r.contextBox=await box(p,'#overlap-context');r.coverBox=await box(p,'#cover-s1');
 r.coverSelected=await snap(p,'mend-'+phase+'-'+w+'x'+h+'-selected');
 const savedBefore=await state(p);await p.locator('#overlap-apply').click();r.coverSaved=await state(p);await p.reload();r.coverReloaded=await state(p);await p.locator('#undo').click();r.coverUndone=await state(p);r.beforeCover=savedBefore;
 rows.push(r);await c.close();
}
{
 const c=await browser.newContext({viewport:{width:320,height:568},serviceWorkers:'block'}),p=await c.newPage();
 await p.goto(url+'new-product/refinement-1/app/',{waitUntil:'networkidle'});
 await p.evaluate(()=>{const es=[...document.querySelectorAll('body, body *')],ss=es.map(e=>parseFloat(getComputedStyle(e).fontSize));es.forEach((e,i)=>e.style.fontSize=ss[i]*2+'px')});
 rows.push({product:'coffee',phase:'after-header-wrap',width:await p.evaluate(()=>document.documentElement.scrollWidth),viewport:320,image:await snap(p,'coffee-after-header-wrap-320-text200'),overflow:await p.locator('body *').evaluateAll(es=>es.filter(e=>{let r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).map(e=>({tag:e.tagName,id:e.id,className:typeof e.className==='string'?e.className:'',right:e.getBoundingClientRect().right})).slice(0,10))});
 await c.close();
}
await browser.close();await fs.writeFile(out+'/observations-c.json',JSON.stringify({createdAt:new Date().toISOString(),rows,errors},null,2)+'\n');
console.log(JSON.stringify({rows:rows.map(r=>({phase:r.phase,viewport:r.viewport,lastSession:r.lastSession,lastVolunteer:r.lastVolunteer,body:r.formBody,draft:r.notesAfterClose,reload:r.notesAfterReload,title:r.titleAfterReload,coverOptions:r.coverOptions,context:r.context,contextBox:r.contextBox,coverBox:r.coverBox,coverUndoExact:JSON.stringify(r.coverUndone)===JSON.stringify(r.beforeCover),editorUndoExact:JSON.stringify(r.undoAfter)===JSON.stringify(r.savedBeforeReopen),width:r.width,overflow:r.overflow})),errors},null,2));
