require('./harness.cjs')(async visit=>{
 for(let w of [1440,320,390]){
 const p=await visit(w,'original');
 await p.shot('original');
 if(w===1440){
 await p.choose(()=>p.keyboard.press('o'),'input/fixtures/harbor-draft.json');
 await p.shot('original-draft');console.log(await p.snap());
 const b=await p.locator('#canvas_minipaint').boundingBox(); console.log(b,await p.locator('#canvas_minipaint_background').boundingBox());
 await p.mouse.move(b.x+20,b.y+50); await p.mouse.down();await p.mouse.move(b.x+196,b.y+50,{steps:12});await p.mouse.up();await p.waitForTimeout(120);
 console.log(await p.snap());await p.keyboard.press('s');await p.waitForTimeout(200);await p.shot('original-export');
 console.log(await p.locator('#popups').innerText());console.log(await p.locator('#popups button').evaluateAll(bs=>bs.map(b=>[b.id,b.textContent])));
 await p.keyboard.press('Escape');await p.keyboard.press('Shift+s');await p.waitForTimeout(120);await p.shot('original-save');
 await p.dl(()=>p.keyboard.press('Enter'),'original-project.json').catch(console.log);
 }else{
 await p.act('#main_menu_0_0');await p.act('#main_menu_1_2');await p.shot('original-open');
 await p.choose(()=>p.act('#main_menu_2_0'),'input/fixtures/harbor-draft.json').catch(console.log);
 await p.shot('original-draft');console.log(await p.snap());
 }
 await p.context().close()
 }
}).catch(e=>{console.log(e);process.exitCode=1});
