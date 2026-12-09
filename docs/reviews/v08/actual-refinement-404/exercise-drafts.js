
await C.page.setViewportSize({width:390,height:844});
await C.page.goto(C.origin.main+'/#/plans?program='+C.programId,{waitUntil:'networkidle'});
await C.page.getByRole('button',{name:'Resume draft: Wednesday — Upper B',exact:true}).waitFor();
C.draftObservations=[];
const tests=[
 ['program:'+C.programId+':1:new','Resume draft'],
 ['8398e13c-7fcc-4a80-ab07-9780fe2eafbe','Resume draft: Saturday — Mixed C'],
 ['eeddc40d-d6ca-43f4-bf05-dfcfa9caf623','Resume draft: Wednesday — Upper B']
];
for(const [sourceId,label] of tests){
 await C.page.getByRole('button',{name:label,exact:true}).press('Enter');
 const dialog=C.page.locator('dialog[open]');
 await dialog.locator('input[name="name"]').waitFor();
 await dialog.locator('details.plan-metadata > summary').click();
 const note=dialog.locator('textarea[name="note"]');
 const actual=await note.inputValue();
 const original=C.nativeOriginal.rows[0].value.planDrafts.find(d=>d.value.sourceId===sourceId).value;
 const observation={sourceId,label,name:await dialog.locator('input[name="name"]').inputValue(),expectedName:original.fields.name,note:actual,expectedNote:original.fields.note,completeNote:actual===original.fields.note,controls:await dialog.locator('input,textarea,select').evaluateAll(es=>es.map(e=>({name:e.name,value:e.value})))};
 C.draftObservations.push(observation);
 await note.press('Control+End');
 await C.capture('19-draft-'+(sourceId.startsWith('program:')?'new':sourceId.slice(0,8))+'-original-end',C.page);
 if(sourceId==='eeddc40d-d6ca-43f4-bf05-dfcfa9caf623'){
  C.continuedPlanId=sourceId;
  const append='\n\n404 preparation: use bench 3 if the wall bench is taken. Record its notch before the first warm-up, then compare the cable handle with the original notes above.';
  await C.page.keyboard.type(append,{delay:3});
  const typed=await note.inputValue(),undo=[],redo=[];
  for(let i=0;i<10;i++){await note.press('Control+z');undo.push(await note.inputValue());if(undo.at(-1)===actual)break;}
  for(let i=0;i<undo.length;i++){await note.press('Control+Shift+z');redo.push(await note.inputValue());}
  C.continuedPlanNote=await note.inputValue();
  C.save('raw/plan-native-undo-redo.json',{sourceId,before:actual,append,typed,undo,redo,undoRestored:undo.at(-1)===actual,redoRestored:C.continuedPlanNote===typed});
  await C.page.getByText('Draft saved',{exact:true}).waitFor();
  await C.capture('20-plan-draft-continued-native-redo',C.page);
 }
 await dialog.locator('button[aria-label="Close"]').click();
 await C.page.locator('.plan-form').waitFor({state:'hidden'});
}
C.save('raw/complete-original-plan-drafts-read.json',C.draftObservations);
await C.page.getByRole('button',{name:'Resume draft: Wednesday — Upper B',exact:true}).click();
const reopened=await C.page.locator('dialog[open] textarea[name="note"]').inputValue();
await C.page.locator('dialog[open] button[aria-label="Close"]').click();
C.save('raw/plan-draft-continued-reopen.json',{expected:C.continuedPlanNote,actual:reopened,match:reopened===C.continuedPlanNote});
await C.capture('21-plan-draft-return-existing-row',C.page);
return {drafts:C.draftObservations.map(o=>({sourceId:o.sourceId,completeNote:o.completeNote,nameMatches:o.name===o.expectedName,noteLength:o.note.length})),continuedReopen:reopened===C.continuedPlanNote,undo:JSON.parse(fs.readFileSync(path.join(C.evidence,'raw/plan-native-undo-redo.json'),'utf8')).undoRestored};
