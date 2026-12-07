return (async()=>{
globalThis.nativeInitial=[];
for(const variant of ['A','B']){
 const launched=await launch(variant);assert(!launched.existed);save(variant+'-blank-profile-provenance.json',launched);
 for(const product of ['stillwork','bookshop','photography']){
  await page.setViewportSize({width:1440,height:960});await goto(product,variant);
  const blankUI=await snap();await shot(product+'-'+variant+'-blank-before-import');
  const blank=await exportNative(product,variant,product+'-'+variant+'-blank-native.json');save(product+'-'+variant+'-blank-ui.json',blankUI);
  if(product==='stillwork')assert.equal(blank.workspace.tickets.length+blank.workspace.notes.length,0);
  if(product==='bookshop'){assert.equal(blank.data.books.length,8);assert.equal(blank.data.reservations.length,0);}
  if(product==='photography'){assert.equal(blank.notes,'');assert.deepEqual(blank.references,[]);}
  await importNative(product,variant);
  const actual=await exportNative(product,variant,product+'-'+variant+'-unchanged-transfer.json');
  const expected=input[product],differences=compare(expected,actual);
  if(product==='stillwork')assert.deepEqual(actual.workspace,expected.workspace);
  else if(product==='bookshop')assert.deepEqual(actual.data,expected.data);
  else assert.deepEqual(actual,expected);
  save(product+'-'+variant+'-unchanged-transfer-comparison.json',{expected,actual,differences});
  nativeInitial.push({variant,product,differences});
  if(product==='stillwork'){
   const notes=await exportNative('notes',variant,'notes-'+variant+'-unchanged-transfer.json');
   assert.deepEqual(notes.notes,input.notes.notes);assert.deepEqual(notes.conversations,input.notes.conversations);
   save('notes-'+variant+'-unchanged-transfer-comparison.json',{expected:input.notes,actual:notes,differences:compare(input.notes,notes)});
  }
 }
}
save('native-initial-summary.json',nativeInitial);
return nativeInitial;
})();