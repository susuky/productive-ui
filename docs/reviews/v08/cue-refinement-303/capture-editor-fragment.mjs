async function captureEditor(page,label,width,enlarged){
 await page.setViewportSize({width,height:width===320?568:width===390?844:900});
 await page.reload({waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);
 await page.locator('[data-edit-task]').first().click();
 if(enlarged)await textDouble(page);
 const id=label+'-editor-'+width+(enlarged?'-text200':'');
 const measure=()=>page.evaluate(()=>{
  const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  const content=document.querySelector('.editor-body')||document.querySelector('#fields');
  const notes=document.querySelector('#fields textarea');
  const a=content.getBoundingClientRect(),b=notes.getBoundingClientRect(),line=parseFloat(getComputedStyle(notes).lineHeight);
  return {width:innerWidth,height:innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,dialog:rect(document.querySelector('#editor')),header:rect(document.querySelector('#form>header')),footer:rect(document.querySelector('#form>footer')),content:rect(content),notes:rect(notes),visibleNotesLines:Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))/line,notesLineHeight:line,notesScrollHeight:notes.scrollHeight,notesClientHeight:notes.clientHeight,contentScrollHeight:content.scrollHeight,contentClientHeight:content.clientHeight,documentWidth:document.documentElement.scrollWidth,dialogWidth:document.querySelector('#editor').scrollWidth,fieldValues:[...document.querySelectorAll('#fields [name]')].map(e=>({name:e.name,value:e.value,checked:e.checked})),visibleText:document.querySelector('#editor').innerText};
 });
 const first=await measure();
 await page.screenshot({path:path.join(out,id+'-first.png')});
 await page.locator('#fields [name=notes]').scrollIntoViewIfNeeded();
 const notes=await measure();
 await page.screenshot({path:path.join(out,id+'-notes.png')});
 await writeFile(path.join(out,id+'.txt'),notes.visibleText);
 delete first.visibleText;delete notes.visibleText;
 report.cases.push({id,label,width,text200:enlarged,editor:true,first,notes});
 if(label==='after'){
  assert(notes.documentWidth<=width,id+' no page overflow');
  assert(notes.content.height>=Math.min(300,notes.height),id+' useful editor area');
  assert(notes.notesClientHeight>=notes.notesScrollHeight-1,id+' one notes scroll owner');
 }
 await page.locator('#close').click();
 await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
}
