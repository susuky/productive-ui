const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const p=await browser.newPage({viewport:{width:1290,height:760}});
 p.setDefaultTimeout(3000);
 p.on('pageerror',e=>console.log('error',e.message));
 await p.goto('file://'+process.cwd()+'/app/index.html');
 const text=Array.from({length:135},(_,i)=>'## Notes\n\nMarker '+i+' — '+'Chapter exercise '.repeat(8)+'\n\n### Topic '+i+'\n\n'+('a paragraph of text for this chapter.\n\n'.repeat(4))).join('');
 await p.setInputFiles('#fileInput',{name:'long.md',mimeType:'text/plain',buffer:Buffer.from(text)});
 await p.waitForFunction(()=>chapters.length===270);
 const show=async(title)=>{
  await p.waitForTimeout(130);
  const state=await p.evaluate(()=>({place,active:chapterIndex,cursor:editor.getCursor(),editorTop:editor.getScrollInfo().top,lineTop:editor.charCoords(place,'local').top,previewTop:out.scrollTop,heading:chapters[chapterIndex].element.getBoundingClientRect().top}));
  console.log(title,state);return state;
 };
 await p.click('#chapters button:nth-child(211)');
 assert.equal((await show('jump')).place.line,1470);
 await p.evaluate(()=>editor.setCursor({line:1472,ch:8}));
 await p.keyboard.press('Alt+b');
 await p.fill('#name','Long workshop exercise with marker 105');
 await p.keyboard.press('Enter');
 await p.click('#chapters button:nth-child(101)');
 await p.click('#marks .jump');
 await show('mark');
 await p.click('#readbutton');await show('read');await p.screenshot({path:'reading.png'});
 await p.click('#readbutton'); const result=await show('edit');
 assert.equal(result.place.line,1472);assert.equal(result.place.ch,8);
 await p.click('#readbutton');
 await p.evaluate(()=>out.scrollTop+=800);const scroll=await show('scroll');
 await p.click('#readbutton');
 assert.equal((await show('after scroll')).cursor.line,scroll.place.line);
 await p.click('#nightbutton');
 await p.screenshot({path:'long.png'});
 await browser.close();console.log('Pass');
})().catch(e=>{console.log(e);process.exit(1)})
