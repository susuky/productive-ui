const {chromium} = require('playwright'), assert = require('node:assert/strict');
const url = 'file://' + process.cwd() + '/app/index.html';
(async()=>{
const browser=await chromium.launch({args:['--no-sandbox']});
try {
 const page = await browser.newPage({viewport:{width:1200,height:760}});
 page.setDefaultTimeout(2200);
 const errors=[];
 page.on('pageerror',e=>{console.log(e);errors.push(e.message)});
 const key = k => page.keyboard.press(k), input = (name,txt) => page.setInputFiles('#fileInput',{name,buffer:Buffer.from(txt),mimeType:'text/plain'});
 const pos = () => page.evaluate(()=>[place,editor.getCursor(),reading,activeChapter?.name,editor.getScrollInfo().top,document.activeElement.id]);
 await page.goto(url);
 const text = '# Workshop\r\n\r\n' + ('## Repeat\r\n\r\n' + 'Example text\r\n\r\n'.repeat(16)).repeat(10) + '# Conclusion\r\n';
 await input('workshop.md',text);
 await page.waitForSelector('#chapters [data-level="2"]');
 await key('Alt+n'); console.log('Alt+n',await pos());
 await page.keyboard.type('Repeat');
 await key('ArrowDown');await key('ArrowDown');await key('Enter');
 console.log('second',await pos());
 assert.equal((await pos())[1].line,36);
 await page.evaluate(()=>editor.setCursor({line:38,ch:5}));
 await key('Control+Shift+b');
 console.log('Ctrl+Shift+B',await pos());
 await page.locator('#name').fill('Paragraph');
 await key('Enter'); await key('Alt+r');
 await page.waitForTimeout(60);
 console.log('reader',await pos());
 await key('Alt+r'); await page.waitForTimeout(60);
 console.log('back',await pos());assert.equal((await pos())[1].ch,5);
 await key('Alt+r');
 await page.evaluate(()=>out.scrollTop+=453);
 await page.waitForTimeout(100);
 console.log('scrolled',await pos());
 const position=(await pos())[0];
 await key('Alt+r'); await page.waitForTimeout(100);
 console.log('scrolled back',await pos());assert.deepEqual((await pos())[1],position);
 await page.locator('#bookmarks .jump').click();
 await page.evaluate(()=>editor.setSelection({line:38,ch:0},{line:38,ch:7}));
 await key('Control+b'); assert.equal(await page.evaluate(()=>editor.getLine(38)),'**Example** text');
 console.log('marked through replacing selection',await page.locator('#bookmarks').innerText());
 await key('Control+s');
 await input('broken.json','{"markdown":"failure"}');
 await page.locator('#notice').waitFor({state:'visible'});await key('Escape');
 assert.equal(await page.evaluate(()=>editor.getLine(38)),'**Example** text');
 await input('empty.md','');
 await page.waitForTimeout(150);
 assert.equal(await page.locator('#chapters .jump').count(),0);
 await page.reload();assert.equal(await page.evaluate(()=>editor.getValue()),'');
 await page.keyboard.insertText('# Title\n\nBody Ω');
 await key('Control+s');
 console.log('save',await page.evaluate(()=>[localStorage.content,out.innerHTML]));
 for (const [k,r] of [['i','_Body_'],['k','`Body`'],['l','<kbd>Body</kbd>']]) {
   await page.evaluate(()=>{editor.setValue('Body');editor.setSelection({line:0,ch:0},{line:0,ch:4});editor.focus()});
   await key('Control+'+k);assert.equal(await page.evaluate(()=>editor.getValue()),r);
 }
 await input('workshop.md',text);
 await page.waitForSelector('#chapters [data-level="2"]');
 await page.locator('#chapters .jump').last().click();
 await page.waitForTimeout(150);console.log('last',await pos());
 await key('Alt+r'); await page.waitForTimeout(150);console.log('last reader',await pos());
 await key('Alt+r'); await page.waitForTimeout(150);console.log('last editor',await pos());
 assert.equal((await pos())[1].line,342);
 await page.setViewportSize({width:320,height:640});
 await key('Alt+n');await key('Escape');console.log('nav dismissed',await pos());
 assert.equal(await page.isVisible('#navigator'),false);
 assert.deepEqual(errors,[]);
 console.log('Keyboard passed');
} finally {await browser.close();}
})()
