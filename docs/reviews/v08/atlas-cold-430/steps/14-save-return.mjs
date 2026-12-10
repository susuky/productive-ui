export default async g=>{
 const p=g.source.page;await p.setViewportSize({width:390,height:844});await p.reload({waitUntil:'networkidle'});
 await p.getByRole('button',{name:'Workout notes',exact:true}).click();
 const note=await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('textbox',{name:'Workout notes',exact:true}).inputValue();
 const returned=await g.capture('18-returned-notes-390',p);
 await p.getByRole('dialog',{name:'Notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
 const values=await p.getByRole('region',{name:'Bench Press sets',exact:true}).locator('input,select').evaluateAll(es=>es.filter(e=>e.getAttribute('aria-label')).map(e=>({label:e.getAttribute('aria-label'),value:e.value})));
 await p.getByRole('link',{name:'Today',exact:true}).click();await p.waitForTimeout(200);const today=await g.capture('19-populated-today-390',p);
 await g.fs.writeFile(g.path.join(g.evidence,'18-return-values.json'),JSON.stringify({note,expected:g.daily.noteCorrected,noteMatches:note===g.daily.noteCorrected,values},null,2));
 return {note,noteMatches:note===g.daily.noteCorrected,values,images:[returned.image,today.image],today:today.state.body,links:await p.getByRole('link').allTextContents(),buttons:await p.getByRole('button').allTextContents()};
};