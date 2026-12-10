export default async g=>{
 const p=g.receiver.page;await p.setViewportSize({width:390,height:844});
 const row=p.getByRole('region',{name:'Dumbbell Incline Row sets',exact:true});const reps=row.getByRole('spinbutton',{name:'Set 3 Reps',exact:true});
 await reps.click();await p.keyboard.press('Control+A');await p.keyboard.type('11');await row.getByRole('combobox',{name:'Set 3 RPE',exact:true}).selectOption('8');await row.getByRole('button',{name:'Log set 3',exact:true}).click();
 await p.getByRole('button',{name:'Workout notes',exact:true}).click();const dialog=p.getByRole('dialog',{name:'Notes',exact:true});const note=dialog.getByRole('textbox',{name:'Workout notes',exact:true});await note.click();await p.keyboard.press('Control+End');
 g.daily.finalNote=g.daily.noteCorrected+'\nFinished after transfer: final row 17.5 kg x 11 at RPE 8.';
 await p.keyboard.type('\nFinished after transfer: final row 17.5 kg x 11 at RPE 8.');await dialog.getByRole('button',{name:'Save notes',exact:true}).click();await p.waitForTimeout(300);
 await p.getByRole('button',{name:'Finish workout',exact:true}).click();await p.waitForTimeout(350);
 const s=await g.capture('33-receiver-finish-workout',p);
 return {image:s.image,body:s.state.body,dialogs:await p.getByRole('dialog').count(),dialog:await p.getByRole('dialog').ariaSnapshot().catch(()=>null),fields:s.state.fields};
};