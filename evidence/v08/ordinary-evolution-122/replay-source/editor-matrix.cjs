globalThis.editorMatrix=async()=>{
 const results=[];
 for(const product of ['stillwork','bookshop','photography'])for(const variant of ['A','B'])for(const view of views122)for(const mode of ['normal','2x']){
 use(variant);await page.setViewportSize(view);await setupEditor(product,variant);const audit=await scaleText(mode);assertScale(audit);await settle();const field=fieldFor(product);const expected=product==='stillwork'?fixtures.document.body:product==='bookshop'?fixtures.reservation.notes:fixtures.inquiry.notes;assert.equal(await field.inputValue(),expected);
 await field.click();await page.keyboard.press('Control+End');await stableScroll();const caret=await field.evaluate(e=>({start:e.selectionStart,end:e.selectionEnd,length:e.value.length,focused:document.activeElement===e,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height},clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,scrollTop:e.scrollTop,selectionText:e.value.slice(Math.max(0,e.selectionStart-80),e.selectionEnd)}));assert.equal(caret.start,expected.length);assert.equal(caret.end,expected.length);assert(caret.focused);assert(caret.scrollWidth<=caret.clientWidth+1);
 const g=await geometry();const stem=product+'-'+variant+'-editor-'+view.width+'x'+view.height+'-'+mode;const snapshot=await snap();const result={product,variant,view,mode,audit,caret,geometry:g,value:await field.inputValue(),expected,snapshot};save(stem+'.json',result);if(view.width===390&&view.height===480&&mode==='2x')await shot(stem);
 results.push({product,variant,view,mode,root:audit.root,fontRatios:audit.fontRatios,finiteLineRatios:audit.finiteLineRatios,unknownLineHeight:audit.unknown.length,fullValueExact:true,caretAtEnd:true,caret,document:g.document});save('editor-matrix-summary.json',results);
 }
 return{states:results.length,allFullValuesExact:results.every(x=>x.fullValueExact),allCaretAtEnd:results.every(x=>x.caretAtEnd),allRoot16Zoom1:results.every(x=>x.root.fontSize==='16px'&&x.root.zoom==='1'&&x.root.viewportScale===1)};
};
return{editorMatrixReady:true};
