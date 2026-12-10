export default async g=>{
 const p=g.receiver.page;await p.getByRole('button',{name:'Previous day',exact:true}).click();await p.getByRole('link',{name:'Health monitor',exact:true}).click();await p.waitForTimeout(200);const health=await g.capture('44-receiver-health-readout',p);
 await p.getByRole('link',{name:'Workouts',exact:true}).click();await p.getByRole('button',{name:/Morning session - steady bench and rows - 430/}).click();await p.reload({waitUntil:'networkidle'});
 await p.getByRole('button',{name:'Workout notes',exact:true}).click();const d=p.getByRole('dialog',{name:'Notes',exact:true});const note=await d.getByRole('textbox',{name:'Workout notes',exact:true}).inputValue();const final=await g.capture('45-receiver-final-note-return',p);await d.getByRole('button',{name:'Close',exact:true}).click();
 const last=await p.getByRole('region',{name:'Dumbbell Incline Row sets',exact:true}).getByRole('spinbutton',{name:'Set 3 Reps',exact:true}).inputValue();
 await p.getByRole('link',{name:'Data and settings',exact:true}).click();await p.bringToFront();await p.getByRole('button',{name:'Download current backup',exact:true}).click();await p.waitForTimeout(350);const native=await g.desktop('46-receiver-native-save-dialog');
 g.receiverExport=g.path.join(g.evidence,'natives/50-receiver-complete.atlas');
 const result={healthImage:health.image,healthBody:health.state.body,finalImage:final.image,note,noteMatches:note===g.daily.finalNote,lastRowReps:last,saveDialog:native};
 await g.fs.writeFile(g.path.join(g.evidence,'45-receiver-final-return-values.json'),JSON.stringify(result,null,2));return result;
};