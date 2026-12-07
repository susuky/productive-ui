globalThis.postEdits=async()=>{
 const result=[];globalThis.postNative={};
 for(const variant of ['A','B']){use(variant);const outputs=await outputProof(variant,'post-edit');const native={};const differences={};
 for(const product of ['stillwork','notes','bookshop','photography']){await goto(product==='notes'?'stillwork':product,variant);native[product]=await exportNative(product,variant,product+'-'+variant+'-post-edit-full.json');differences[product]=compare(input[product],native[product]);}
 assert.deepEqual(native.stillwork.workspace.tickets,input.stillwork.workspace.tickets);assert.deepEqual(native.stillwork.workspace.noteOrder,input.stillwork.workspace.noteOrder);assert.equal(native.stillwork.workspace.notes.length,2);for(let i=0;i<2;i++){const a=input.stillwork.workspace.notes[i],b=native.stillwork.workspace.notes[i];for(const key of Object.keys(a))if(key!=='updatedAt')assert.deepEqual(b[key],a[key]);}
 assert.deepEqual(native.notes.notes,native.stillwork.workspace.notes);assert.deepEqual(native.notes.conversations,native.stillwork.workspace.tickets);assert.deepEqual(native.bookshop.data.books,input.bookshop.data.books);assert.deepEqual(native.bookshop.data.reservations,input.bookshop.data.reservations);
 for(const key of Object.keys(input.photography))if(!['updatedAt','savedAt'].includes(key))assert.deepEqual(native.photography[key],input.photography[key]);assert.notEqual(native.photography.updatedAt,input.photography.updatedAt);assert.notEqual(native.photography.savedAt,input.photography.savedAt);
 const repeated=await exportNative('photography',variant,'photography-'+variant+'-repeated-post-edit.json');assert.deepEqual(repeated,native.photography);
 postNative[variant]=native;save('post-edit-preservation-'+variant+'.json',{variant,native,differences,outputs,repeatedPhotoExact:true});result.push({variant,differences,outputs});save('post-edit-preservation-summary.json',result);
 }
 return result;
};
return {postEditsReady:true};
