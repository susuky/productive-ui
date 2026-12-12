const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.setDefaultTimeout(2500);
try{
await p.goto('file://'+process.cwd()+'/app/index.html');
await p.evaluate(()=>editor.setValue('## First\n\nHeading\n-------\n\n## First\n\nBefore'));
await p.click('#chapters button:nth-child(3)');await p.click('#add');await p.fill('#name','A');
await p.keyboard.press('Enter');await p.evaluate(()=>editor.replaceRange('preface\n\n',{line:5,ch:0}));
await p.click('#marks button.jump');assert.equal(await p.evaluate(()=>editor.getCursor().line),7);
console.log('Bookmark moves on exact-position insertion');
await p.evaluate(()=>editor.setSelection({line:9,ch:0},{line:9,ch:5}));
await p.click('#readbutton');await p.click('#readbutton');assert.equal(await p.evaluate(()=>editor.getSelection()),'Befor');
console.log('Selection retained through Read and Edit');
await p.click('#marks button[title^=Rename]');await p.fill('#name','   ');await p.keyboard.press('Enter');assert(await p.isVisible('#naming'));await p.keyboard.press('Escape');assert(await p.evaluate(()=>document.activeElement.title.includes('Rename')));
console.log('Whitespace validation, Escape and focus return');
await p.click('#readbutton');await p.click('#chapters button:nth-child(2)');await p.click('#quickAdd');await p.fill('#name','From reading');await p.keyboard.press('Enter');await p.click('#readbutton');assert.equal(await p.evaluate(()=>editor.getCursor().line),2);
console.log('Add a bookmark in reading view at a Setext heading');
}finally{await b.close()}})();
