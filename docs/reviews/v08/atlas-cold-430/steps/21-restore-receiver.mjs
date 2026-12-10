export default async g=>{
 const p=g.receiver.page;await p.getByText('匯入既有紀錄',{exact:true}).click();await p.getByText('從完整備份還原',{exact:true}).click();await p.locator('input[type=file][accept*=".atlas"]').setInputFiles(g.sourceExport);
 const selection=await g.capture('29-receiver-source-native-selected',p);
 await p.getByRole('button',{name:'確認還原或接續',exact:true}).click();
 await p.getByText('Restored 392 records and 7 attachments.',{exact:true}).waitFor({state:'visible',timeout:25000});
 const restored=await g.capture('30-receiver-restore-complete',p);
 await p.getByRole('link',{name:'Today',exact:true}).click();await p.waitForTimeout(200);
 const today=await g.capture('31-receiver-populated',p);
 await p.getByRole('button',{name:'Continue workout',exact:true}).click();await p.getByRole('button',{name:'Workout notes',exact:true}).click();
 const note=await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('textbox',{name:'Workout notes',exact:true}).inputValue();
 const notes=await g.capture('32-receiver-transferred-notes',p);
 await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
 return {images:[selection.image,restored.image,today.image,notes.image],restored:restored.state.body,note,noteMatches:note===g.daily.noteCorrected,headings:await p.getByRole('heading').allTextContents()};
};