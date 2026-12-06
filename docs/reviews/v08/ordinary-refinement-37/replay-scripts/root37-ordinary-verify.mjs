import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
const root='/home/nvidia/ping/productive-ui', evidence=path.join(root,'evidence/v08/ordinary-refinement-37',process.env.R37_ATTEMPT||'attempt-1');
await fs.mkdir(evidence,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const selected=process.env.R37_CASES?.split(',');
const results=[];
const read=async name=>JSON.parse(await fs.readFile(path.join(root,'evidence/v08/ordinary-cold-36',name+'-native-before.json'),'utf8'));
const original={coffee:await read('coffee'),pottery:await read('pottery'),workspace:await read('workspace')};
const write=async(name,data)=>fs.writeFile(path.join(evidence,name),typeof data==='string'?data:JSON.stringify(data,null,2)+'\n');
function differences(a,b,p='$',out=[]){if(a===b)return out;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))differences(a[k],b[k],p+'.'+k,out);}else out.push({path:p,before:a,after:b});return out;}
function records(a,b){const bm=new Map(b.map(x=>[x.id,x]));return a.flatMap(x=>differences(x,bm.get(x.id),'id:'+x.id));}
async function download(page,trigger,filename){const promise=page.waitForEvent('download');await trigger();const file=await promise;await file.saveAs(path.join(evidence,filename));return JSON.parse(await fs.readFile(path.join(evidence,filename),'utf8'));}
async function importData(page,kind){
 const file=path.join(root,'evidence/v08/ordinary-cold-36',kind+'-native-before.json');
 if(kind==='coffee'){await page.locator('#dataMenu>summary').click();const fc=page.waitForEvent('filechooser');await page.locator('#importNotes').click();await (await fc).setFiles(file);await page.waitForFunction(()=>document.querySelector('#allCount')?.textContent==='8');}
 if(kind==='pottery'){await page.locator('[data-action="data-menu"]').click();const fc=page.waitForEvent('filechooser');await page.getByRole('menuitem',{name:'匯入課程資料',exact:true}).click();await (await fc).setFiles(file);await page.locator('#submit-form').click();await page.waitForFunction(()=>document.querySelectorAll('.course-item').length===7);}
 if(kind==='workspace'){await page.getByRole('button',{name:'Workspace options',exact:true}).click();const fc=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Import backup',exact:true}).click();await (await fc).setFiles(file);await page.getByRole('button',{name:'Import workspace',exact:true}).click();await page.locator('.ticket').first().waitFor();}
}
async function enlarge(page,label,variant){const data=await page.evaluate(async url=>{const m=await import(url);window.r37Text=m;return await m.enlargeText(2);},'/'+variant+'/tools/text-enlargement.mjs');await write(label+'-2x.json',data);return data;}
async function snap(page,name){await page.evaluate(()=>document.fonts.ready.then(()=>true));await page.screenshot({path:path.join(evidence,name+'.png')});return await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,focus:{tag:document.activeElement?.tagName,id:document.activeElement?.id,text:document.activeElement?.textContent},body:document.body.innerText}));}
async function run(kind,variant){
 const label=kind+'-'+variant;if(selected&&!selected.includes(label))return;
 const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true,locale:'zh-TW',timezoneId:'Asia/Taipei'});
 const page=await context.newPage();const events=[],errors=[];page.on('pageerror',e=>errors.push(String(e)));
 const record={kind,variant,at:new Date().toISOString(),events,errors};
 try{
  const sub=kind==='workspace'?'workspace/demo/':kind+'/';
  await page.goto('http://127.0.0.1:19512/'+variant+'/'+sub,{waitUntil:'networkidle'});
  if(kind==='pottery'){
   const first=await page.locator('#enrolled-roster tr').all();
   record.sixthInitial=first.length>6?await first[6].boundingBox():await page.locator('#enrolled-roster tbody tr').nth(5).boundingBox();
   await snap(page,label+'-six-person-desktop');
  }
  await importData(page,kind);events.push({action:'native import through file chooser',complete:true});
  if(kind==='coffee'){
   const cup=original.coffee.notes.find(n=>n.bean.startsWith('晨雨'));
   await page.locator('[data-open="'+cup.id+'"]').click();
   record.desktop=await snap(page,label+'-authored-desktop');
   record.title=await page.locator('.detail-title').evaluate(e=>({text:e.textContent,font:getComputedStyle(e).fontFamily,bounds:e.getBoundingClientRect().toJSON()}));
   record.recipeBefore=await page.locator('.recipe-block').boundingBox();
   record.hasRecipeJump=await page.locator('[data-recipe]').count();
   if(record.hasRecipeJump){await page.locator('[data-recipe]').click();await page.waitForFunction(()=>document.activeElement?.matches('.recipe-block'));await page.waitForTimeout(400);record.recipeAfter=await page.locator('.recipe-block').boundingBox();await snap(page,label+'-recipe-jump');}
   await page.setViewportSize({width:360,height:640});await page.reload({waitUntil:'networkidle'});
   await enlarge(page,label,variant);record.phone=await snap(page,label+'-phone-2x');
   if(record.hasRecipeJump){await page.locator('[data-recipe]').click();await page.waitForTimeout(400);record.recipe2x=await page.locator('.recipe-block').boundingBox();await snap(page,label+'-recipe-2x');}
   await page.setViewportSize({width:1440,height:900});await page.reload({waitUntil:'networkidle'});
   await page.locator('#dataMenu>summary').click();
   record.native=await download(page,()=>page.locator('#exportNotes').click(),label+'-native-after.json');
   record.nativeDifferences=records(original.coffee.notes,record.native.notes);
  }
  if(kind==='pottery'){
   const course=original.pottery.classes.find(c=>c.title.startsWith('冬雨茶器'));
   const person=course.people.find(p=>p.name.includes('Iris'));
   await page.locator('[data-action="select-class"][data-id="'+course.id+'"]').click();
   await page.locator('.class-note>summary').click();
   await page.locator('[data-person="'+person.id+'"] .note-disclosure>summary').click();
   record.openBefore=await page.locator('#detail-pane').evaluate(e=>({course:e.querySelector('.class-note')?.open,people:[...e.querySelectorAll('.note-disclosure[open]')].map(n=>n.closest('[data-person]').dataset.person)}));
   await page.locator('[data-action="attendance"][data-person="'+person.id+'"]').click();await page.getByRole('menuitemradio',{name:'缺席',exact:true}).click();
   record.openAfterAttendance=await page.locator('#detail-pane').evaluate(e=>({course:e.querySelector('.class-note')?.open,people:[...e.querySelectorAll('.note-disclosure[open]')].map(n=>n.closest('[data-person]').dataset.person)}));
   await page.locator('#undo-button').click();
   await page.locator('[data-action="select-class"]').first().click();
   await page.locator('[data-action="select-class"][data-id="'+course.id+'"]').click();
   record.openAfterReturn=await page.locator('#detail-pane').evaluate(e=>({course:e.querySelector('.class-note')?.open,people:[...e.querySelectorAll('.note-disclosure[open]')].map(n=>n.closest('[data-person]').dataset.person)}));
   await snap(page,label+'-notes-after-return');
   await page.setViewportSize({width:360,height:640});await enlarge(page,label,variant);record.phone=await snap(page,label+'-phone-2x');
   await page.setViewportSize({width:1440,height:900});await page.reload({waitUntil:'networkidle'});
   await page.locator('[data-action="data-menu"]').click();
   record.native=await download(page,()=>page.getByRole('menuitem',{name:'下載資料備份',exact:true}).click(),label+'-native-after.json');
   record.nativeDifferences=records(original.pottery.classes,record.native.classes);
  }
  if(kind==='workspace'){
   await page.locator('[data-nav="editor"]').click();
   const note=original.workspace.workspace.notes.find(n=>n.title.startsWith('冬雨工作日'));
   await page.locator('[data-note="'+note.id+'"]').click();
   await page.locator('#note-body').focus();await page.locator('#note-body').evaluate(e=>e.setSelectionRange(0,0));
   await page.locator('#preview-note').click();
   record.firstPreview=await page.locator('.document-content').evaluate(e=>({scrollTop:e.scrollTop,port:e.getBoundingClientRect().toJSON(),title:e.querySelector('#note-title').getBoundingClientRect().toJSON()}));
   await snap(page,label+'-first-preview');
   await page.locator('#new-note').click();
   record.newNote={bodyVisible:await page.locator('#note-body').isVisible(),mode:await page.locator('#preview-note').textContent()};
   await snap(page,label+'-new-note');
   if(!record.newNote.bodyVisible){events.push({action:'New body-entry observation',result:'Body editor is hidden until Write'});await page.locator('#preview-note').click();}
   await page.locator('#note-title').fill('班後交接 / Studio handoff — 37');
   await page.locator('#note-body').fill('今天的茶碗已放上第二層木架。Iris 的作品留在靠窗處，請保留原本的姓名標籤。\n\nTomorrow: photograph the foot rings before glazing. Use the side light and keep filenames aligned with the original class list.\n\n最後に：白い釉薬は薄く、縁の厚みを写真で記録する。');
   await page.locator('#save-note').click();
   await page.locator('[data-note="'+note.id+'"]').click();
   if((await page.locator('#preview-note').textContent())==='Preview')await page.locator('#preview-note').click();
   await page.setViewportSize({width:360,height:640});await enlarge(page,label,variant);record.phone=await snap(page,label+'-phone-2x');
   record.phoneTitle=await page.locator('.document-content').evaluate(e=>({scrollTop:e.scrollTop,port:e.getBoundingClientRect().toJSON(),title:e.querySelector('#note-title').getBoundingClientRect().toJSON()}));
   await page.setViewportSize({width:1440,height:900});await page.reload({waitUntil:'networkidle'});
   await page.getByRole('button',{name:'Workspace options',exact:true}).click();
   record.native=await download(page,()=>page.getByRole('button',{name:'Export workspace',exact:true}).click(),label+'-native-after.json');
   record.nativeDifferences=[...records(original.workspace.workspace.notes,record.native.workspace.notes),...records(original.workspace.workspace.tickets,record.native.workspace.tickets),...records(original.workspace.workspace.activity,record.native.workspace.activity)];
  }
  record.status='completed';
 }catch(e){record.status='failed';record.error=String(e);record.stack=e.stack;await page.screenshot({path:path.join(evidence,label+'-failure.png')}).catch(()=>{});}
 finally{record.closedAt=new Date().toISOString();await write(label+'-result.json',record);results.push({kind,variant,status:record.status,error:record.error,nativeDifferences:record.nativeDifferences?.length,pageErrors:errors});await context.close();}
}
try{await Promise.all(['coffee','pottery','workspace'].flatMap(kind=>['before','after'].map(variant=>run(kind,variant))));await write('summary.json',results);console.log(JSON.stringify(results,null,2));}finally{await browser.close();}
