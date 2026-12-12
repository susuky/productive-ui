const {chromium}=require('playwright'),a=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true});
 for (const width of [320,390]) {
 const p=await b.newPage({viewport:{width,height:640},isMobile:true,hasTouch:true});p.setDefaultTimeout(2000);
 const errs=[];p.on('pageerror',e=>errs.push(e.stack));
 await p.goto('file://'+process.cwd()+'/app/index.html');
 await p.tap('#navigator'); await p.locator('#chapters button').nth(5).tap();
 await p.tap('#source .quick');await p.fill('#name','Workshop');await p.tap('#accept');
 await p.tap('#readbutton');await p.tap('#navigator');await p.locator('#bookmarks .jump').tap();
 await p.tap('#readbutton'); await p.waitForTimeout(120);
 a.equal(await p.evaluate(()=>editor.getCursor().line),34);
 a.equal(await p.evaluate(()=>document.body.scrollWidth),width);
 await p.evaluate(()=>editor.replaceRange('',{line:34,ch:0},{line:38,ch:0}));
 a.equal(await p.evaluate(()=>workspace().bookmarks[0].position),null);
 await p.evaluate(()=>editor.undo());await p.waitForTimeout(70);
 console.log(width,'undo',await p.evaluate(()=>workspace().bookmarks[0]),errs);
 await p.evaluate(()=>editor.replaceRange(' **live text**',{line:36,ch:0}));
 a.ok((await p.locator('#out strong').allTextContents()).includes('live text'));
 a.deepEqual(errs,[]);await p.close();
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
