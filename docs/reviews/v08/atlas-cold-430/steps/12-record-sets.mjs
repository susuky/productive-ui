export default async g=>{
 const p=g.source.page;
 const bench=p.getByRole('region',{name:'Bench Press sets',exact:true});
 const first=bench.getByRole('textbox',{name:'Set 1 Total weight kg',exact:true});
 await first.click();await p.keyboard.press('Control+A');await p.keyboard.type('42.5');
 await bench.getByRole('combobox',{name:'Set 1 RPE',exact:true}).selectOption('7.5');
 await bench.getByRole('button',{name:'Log set 1',exact:true}).click();
 const entered=await first.inputValue();
 await first.click();await p.keyboard.press('Control+A');await p.keyboard.type('40.0');
 const corrected=await first.inputValue();
 await p.keyboard.press('Control+z');const undone=await first.inputValue();
 await p.keyboard.press('Control+Shift+z');const redone=await first.inputValue();
 await p.keyboard.press('Tab');
 for(const [i,rpe]of [[2,'8'],[3,'8']]){await bench.getByRole('combobox',{name:'Set '+i+' RPE',exact:true}).selectOption(rpe);await bench.getByRole('button',{name:'Log set '+i,exact:true}).click();}
 const row=p.getByRole('region',{name:'Dumbbell Incline Row sets',exact:true});
 for(const [i,rpe]of [[1,'7'],[2,'7.5']]){await row.getByRole('combobox',{name:'Set '+i+' RPE',exact:true}).selectOption(rpe);await row.getByRole('button',{name:'Log set '+i,exact:true}).click();}
 await p.waitForTimeout(500);
 const result={entered,corrected,undone,redone,afterBlur:await first.inputValue(),bench:await bench.locator('input,select').evaluateAll(es=>es.filter(e=>e.getAttribute('aria-label')).map(e=>({label:e.getAttribute('aria-label'),value:e.value}))),row:await row.locator('input,select').evaluateAll(es=>es.filter(e=>e.getAttribute('aria-label')).map(e=>({label:e.getAttribute('aria-label'),value:e.value})))};
 await g.fs.writeFile(g.path.join(g.evidence,'15-set-correction-values.json'),JSON.stringify(result,null,2));
 await p.getByRole('button',{name:'Workout notes',exact:true}).click();
 const s=await g.capture('15-notes-entry-390',p);
 return {correction:result,image:s.image,dialog:await p.getByRole('dialog').ariaSnapshot().catch(()=>null),fields:s.state.fields.filter(x=>x.tag==='TEXTAREA')};
};