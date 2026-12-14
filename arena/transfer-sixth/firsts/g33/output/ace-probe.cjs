require('./runtime.cjs')(async(make)=>{
 const {p,hit,shot}=await make();
 await p.waitForTimeout(500);
 await p.evaluate(()=>document.addEventListener('keydown',e=> console.warn(JSON.stringify([document.activeElement.className,e.key,e.keyCode,e.code])),true));
 await hit('#editor .ace_content');
 const probe=async tag=>{
   await p.waitForTimeout(250);
   console.log(tag,await p.evaluate(()=>[document.activeElement.outerHTML.slice(0,150),document.querySelector('#ace_settingsmenu')?.innerText?.slice(0,100),GraphvizOnline.editor.commands.commands.showSettingsMenu?.bindKey]));
 };
 await probe('focused');
 await p.keyboard.press('Control+,');await probe('ctrl+,');
 await p.keyboard.press('Escape');
 await p.keyboard.press('Control+f');await probe('ctrl+f');
 await p.locator('.ace_search_field').first().fill('check_west');await p.keyboard.press('Enter');await p.keyboard.press('Escape');await probe('after find');
 await p.keyboard.press('Control+,');await probe('after find ctrl+,');
 await p.keyboard.press('Escape');await hit('button[data-command=showSettingsMenu]');await probe('button');
 await shot('settings-manual');
})
