const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']});try{
for (const width of [320,390]) {
const p=await b.newPage({viewport:{width,height:500},hasTouch:true,isMobile:true});p.setDefaultTimeout(1600);await p.goto('file://'+process.cwd()+'/app/index.html');
await p.evaluate(()=>{editor.setValue('# Lesson\n\n'+('Example paragraph.\n\n'.repeat(80))+'## Finish\n\nOne two');editor.setCursor({line:164,ch:3})});
await p.tap('#readbutton');await p.tap('#readbutton');await p.keyboard.insertText('!');
await p.waitForTimeout(220);assert.equal(await p.evaluate(()=>editor.getLine(164)),'One! two');
await p.tap('#addbutton');await p.fill('#markName','Next chapter');await p.tap('#commitMark');await p.tap('#outlineToggle');await p.tap('#bookmarks .jump');
assert.deepEqual(await p.evaluate(()=>plain(editor.getCursor())),{line:164,ch:4});
await p.tap('#morebutton');await p.tap('#phoneDownload');const d=p.waitForEvent('download');await p.tap('#saveas-workspace');console.log(width,'touch, caret, typing, bookmark, workspace', (await d).suggestedFilename());
}}finally{await b.close()}})()
