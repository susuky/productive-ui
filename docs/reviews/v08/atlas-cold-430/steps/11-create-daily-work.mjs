export default async g=>{
 const p=g.source.page;const dialog=p.getByRole('dialog',{name:'Add workout log'});
 g.daily={title:'Morning session - steady bench and rows - 430',basedOn:'Atlas 412 — steady bench and rows',duration:'45',date:'2026-12-09',noteOriginal:'Bench: 37.5 kg x 8 felt stable.\nRow: 17.5 kg x 10; pause 1 second at the top.\nNext visit: repeat before adding load.',noteCorrected:'Bench: 40.0 kg x 8 felt stable.\nRow: 17.5 kg x 10; pause 1 second at the top.\nNext visit: repeat before adding load.'};
 await g.fs.writeFile(g.path.join(g.evidence,'inputs/daily-intent.json'),JSON.stringify(g.daily,null,2));
 await dialog.getByRole('combobox',{name:'Based on',exact:true}).selectOption({label:g.daily.basedOn});
 await dialog.getByRole('textbox',{name:'Name (optional)',exact:true}).click();await p.keyboard.press('Control+A');await p.keyboard.type(g.daily.title);
 await dialog.getByRole('spinbutton',{name:'Duration (minutes, optional)',exact:true}).click();await p.keyboard.press('Control+A');await p.keyboard.type(g.daily.duration);
 await g.capture('13-create-complete-input-390',p);
 await dialog.getByRole('button',{name:'Create',exact:true}).click();await p.waitForTimeout(500);
 g.daily.url=p.url();
 const s=await g.capture('14-new-daily-work-390',p);
 await g.fs.writeFile(g.path.join(g.evidence,'14-new-daily-work-aria.txt'),await p.locator('main').ariaSnapshot());
 return {image:s.image,url:s.state.url,fields:s.state.fields,headings:await p.getByRole('heading').allTextContents(),buttons:await p.getByRole('button').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')||e.innerText).filter(Boolean))};
};