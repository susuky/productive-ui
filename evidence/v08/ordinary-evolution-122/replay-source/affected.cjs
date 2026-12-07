globalThis.views122=[{width:1440,height:960},{width:390,height:844},{width:320,height:568},{width:390,height:480}];
globalThis.assertScale=a=>{assert.equal(a.root.fontSize,'16px');assert.equal(a.root.zoom,'1');assert.equal(a.root.viewportScale,1);assert(a.fontRatios.every(r=>r===(a.mode==='2x'?2:1)));assert(a.finiteLineRatios.every(r=>Math.abs(r-(a.mode==='2x'?2:1))<0.00001));};
globalThis.affectedState=async(product,variant,view,mode,screens=false)=>{
 use(variant);await page.setViewportSize(view);await goto(product,variant);
 let host;
 if(product==='stillwork'){await setupEditor(product,variant,false);if(!await page.locator('#preview-note').isVisible())await menu('.notes-data-menu');await page.locator('#preview-note').click();await page.locator('#document-preview').waitFor({state:'visible'});host='.document-content';}
 if(product==='bookshop'){await page.locator('.book-title-button[data-id="book-1"]').click();await page.locator('#modal').waitFor({state:'visible'});host='#modal .dialog-body';}
 if(product==='photography'){await page.locator('[data-open-photo="brand-studio"]').first().click();await page.locator('#photo-dialog').waitFor({state:'visible'});await page.locator('#detail-image').evaluate(i=>i.complete?Promise.resolve():new Promise(r=>i.onload=r));host='#photo-dialog';}
 await settle();const audit=await scaleText(mode);assertScale(audit);await settle();
 const stem=product+'-'+variant+'-affected-'+view.width+'x'+view.height+'-'+mode;
 const top=await geometry(host);const all=await geometry();const extra=await page.evaluate(product=>{
 const r=e=>e?{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,text:e.textContent}:null;
 if(product==='stillwork'){const p=document.querySelector('#document-preview');return{preview:r(p),editorValue:document.querySelector('#note-body').value,content:r(document.querySelector('.document-content'))};}
 if(product==='bookshop'){const m=document.querySelector('#modal');return{modal:r(m),header:r(m.querySelector('.dialog-header')),footer:r(m.querySelector('.dialog-footer')),title:r(m.querySelector('#book-detail-title')||m.querySelector('.detail-copy h3')),description:m.querySelector('.detail-description').textContent,cover:m.querySelector('.book-cover')?.outerHTML||m.querySelector('.detail-layout')?.firstElementChild?.outerHTML,images:[...m.querySelectorAll('img')].map(i=>({src:i.currentSrc,loaded:i.complete&&i.naturalWidth>0,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,rect:r(i)}))};}
 const i=document.querySelector('#detail-image');return{dialog:r(document.querySelector('#photo-dialog')),header:r(document.querySelector('#photo-dialog .dialog-top')),image:{src:i.currentSrc,alt:i.alt,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight,rect:r(i)},title:document.querySelector('#photo-title').textContent,description:document.querySelector('#photo-description').textContent,use:r(document.querySelector('#use-photo')),previous:r(document.querySelector('#previous-photo')),next:r(document.querySelector('#next-photo'))};
 },product);
 if(product==='stillwork'){assert.equal(extra.editorValue,fixtures.document.body);for(const token of fixtures.document.body.match(/\S{100,}/g)||[])assert(extra.preview.text.includes(token));if(variant==='B')assert(extra.preview.scrollWidth<=extra.preview.clientWidth+1);}
 if(product==='bookshop'){assert.equal(extra.title.text,fixtures.book.title);assert.equal(extra.description,fixtures.book.description);assert(extra.cover);}
 if(product==='photography')assert(extra.image.naturalWidth>0);
 if(screens)await shot(stem+'-top');
 await page.locator(host).focus();await page.keyboard.press('Control+End');await stableScroll();const bottom=await geometry(host);if(screens)await shot(stem+'-bottom');
 const result={product,variant,view,mode,audit,top,bottom,all,extra};save(stem+'.json',result);
 return{product,variant,view,mode,root:audit.root,fontRatios:audit.fontRatios,finiteLineRatios:audit.finiteLineRatios,unknownLineHeight:audit.unknown.length,hostHeight:top.host.clientHeight,hostWidth:top.host.clientWidth,scrollWidth:top.host.scrollWidth,preview:extra.preview?{clientWidth:extra.preview.clientWidth,scrollWidth:extra.preview.scrollWidth}:null,headerHeight:extra.header?.height,dialogWidth:extra.modal?.width||extra.dialog?.width,descriptionExact:product==='bookshop'?extra.description===fixtures.book.description:undefined,photo:extra.image};
};
return {affectedReady:true};
