export default async g=>{
 const p=g.source.page;await p.setViewportSize({width:390,height:400});
 const dialog=p.getByRole('dialog',{name:'Notes',exact:true});const note=dialog.getByRole('textbox',{name:'Workout notes',exact:true});
 await note.click();await p.keyboard.type(g.daily.noteOriginal);
 await p.keyboard.press('Control+Home');for(let i=0;i<7;i++)await p.keyboard.press('ArrowRight');for(let i=0;i<4;i++)await p.keyboard.press('Shift+ArrowRight');
 const selection=await note.evaluate(e=>({start:e.selectionStart,end:e.selectionEnd,text:e.value.slice(e.selectionStart,e.selectionEnd)}));
 await p.keyboard.type('40.0');const corrected=await note.inputValue();
 await p.keyboard.press('Control+z');const undone=await note.inputValue();
 await p.keyboard.press('Control+Shift+z');const redone=await note.inputValue();
 const values={original:g.daily.noteOriginal,selection,corrected,undone,redone,expected:g.daily.noteCorrected,pass:corrected===g.daily.noteCorrected&&undone===g.daily.noteOriginal&&redone===g.daily.noteCorrected};
 await g.fs.writeFile(g.path.join(g.evidence,'16-native-note-correction.json'),JSON.stringify(values,null,2));
 const before=await g.capture('16-short-note-corrected',p);
 const save=dialog.getByRole('button',{name:'Save notes',exact:true});const saveBox=await save.boundingBox();
 await save.click();await p.waitForTimeout(350);
 const after=await g.capture('17-short-note-saved',p);
 return {values,saveBox,before:before.image,after:after.image,dialogCount:await p.getByRole('dialog').count()};
};