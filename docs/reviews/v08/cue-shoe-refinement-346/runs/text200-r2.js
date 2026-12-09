const h=state.test;
const text=await import('file://'+path.join(doc,'skill/scripts/text-enlargement.mjs'));
const {auditInterface}=await import('file://'+path.join(doc,'skill/scripts/audit-interface.mjs'));
const {default:AxeBuilder}=await import('@axe-core/playwright');
const results=[];
for(const kind of ['shoe']){
 const p=state.pages[kind];await h.native(kind,kind+'-text200-r2-before-native');
 for(const includeRoot of [false,true])for(const width of [320,390]){
  const mode=includeRoot?'with-root':'fixed-root',prefix=kind+'-text200-r2-'+mode+'-'+width;
  await p.setViewportSize({width,height:width===320?568:844});
  if(kind==='cue')await p.locator('[data-edit-task="'+state.workIds.cueTask+'"]').click();else await p.locator('[data-action=edit]').click();
  const originalFields=await h.readEditor(kind),notes=p.locator('[name=notes]'),before=await notes.inputValue();
  const first=await p.evaluate(text.enlargeText,{factor:2,includeRoot});h.write(prefix+'-original-font-lineheight-records',first);
  await capture(kind,prefix+'-active-top');
  let step={kind,width,includeRoot,originalComplete:first.complete,originalRoot:first.rootFontSize};
  try{
   await notes.click();await notes.press('Control+Home');await notes.press('ArrowRight');
   const caret=await notes.evaluate(el=>({start:el.selectionStart,end:el.selectionEnd}));
   const phrase=' handoff checked '; const wanted=before.slice(0,caret.start)+phrase+before.slice(caret.end);
   await notes.pressSequentially(phrase,{delay:12});h.assert.equal(await notes.inputValue(),wanted);
   await notes.press('Control+z');const undone=await notes.inputValue();step.nativeUndoFullValue=undone===before;
   if(undone!==before){h.write(prefix+'-first-text-history-failure-values',{before,wanted,actual:undone,caret});await capture(kind,prefix+'-first-text-history-failure');throw Error('Native text Undo did not restore the complete original value');}
   await notes.press('Control+Shift+z');h.assert.equal(await notes.inputValue(),wanted);step.nativeRedoFullValue=true;
   await notes.press('Control+z');h.assert.equal(await notes.inputValue(),before);
   await state.contexts[kind].grantPermissions(['clipboard-read','clipboard-write']);
   await notes.press('Control+Home');await notes.press('ArrowRight');await notes.press('Shift+ArrowRight');await notes.press('Shift+ArrowRight');
   const selection=await notes.evaluate(el=>({start:el.selectionStart,end:el.selectionEnd}));const pasted='交班補充\n原始末行：é／μ／A–B';
   await p.evaluate(value=>navigator.clipboard.writeText(value),pasted);await notes.press('Control+v');const pasteExpected=before.slice(0,selection.start)+pasted+before.slice(selection.end);h.assert.equal(await notes.inputValue(),pasteExpected);
   await notes.press('Control+z');h.assert.equal(await notes.inputValue(),before);await notes.press('Control+Shift+z');h.assert.equal(await notes.inputValue(),pasteExpected);await notes.press('Control+z');h.assert.equal(await notes.inputValue(),before);step.multilineClipboardRangeUndoRedo=true;
   const afterInput=await p.evaluate(text.observeEnlargedText,'after-input');h.write(prefix+'-after-input-observation',afterInput);
   const fresh=await p.evaluate(text.enlargeText,{factor:2,includeRoot});h.write(prefix+'-settled-active-font-records',fresh);
   await notes.press('Control+End');await capture(kind,prefix+'-active-end');
   const save=p.locator(kind==='cue'?'#form button[type=submit]':'#save-button');step.saveBounds=await save.boundingBox();step.editorValuesEqual=JSON.stringify(await h.readEditor(kind))===JSON.stringify(originalFields);
   await save.click();await p.locator('#editor').waitFor({state:'hidden'});
   h.write(prefix+'-after-save-before-recapture',await p.evaluate(text.observeEnlargedText,'after-save'));
   h.write(prefix+'-saved-font-records',await p.evaluate(text.enlargeText,{factor:2,includeRoot}));
   await p.evaluate(()=>scrollTo(0,0));await capture(kind,prefix+'-saved');
   h.write(prefix+'-rendered-audit',await p.evaluate(auditInterface,{root:kind==='cue'?'#work':'.work-ticket',minTextPx:12,targetPx:24}));
   step.success=true;
  }catch(error){step.error=String(error);h.write(prefix+'-outcome',step);throw error;}
  finally{await p.evaluate(text.restoreText);}
  h.write(prefix+'-outcome',step);results.push(step);
 }
 await h.native(kind,kind+'-text200-r2-after-native');
 h.assert.ok(fs.readFileSync(path.join(ev,kind+'-text200-r2-before-native.json')).equals(fs.readFileSync(path.join(ev,kind+'-text200-r2-after-native.json'))),'Text correction returned all native bytes to its saved baseline');
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>scrollTo(0,0));
 h.write(kind+'-axe-populated',await new AxeBuilder({page:p}).analyze());
 h.write(kind+'-audit-populated',await p.evaluate(auditInterface,{root:kind==='cue'?'#work':'.work-ticket',minTextPx:12,targetPx:24}));
 if(kind==='cue')await p.locator('[data-edit-task="'+state.workIds.cueTask+'"]').click();else await p.locator('[data-action=edit]').click();
 h.write(kind+'-axe-active',await new AxeBuilder({page:p}).analyze());
 h.write(kind+'-audit-active',await p.evaluate(auditInterface,{root:'#editor',minTextPx:12,targetPx:24}));
 await p.locator(kind==='cue'?'#close':'#editor-close').click();
}
h.write('text200-r2-summary',results);return results;