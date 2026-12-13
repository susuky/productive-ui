const test=require('./harness.cjs'),assert=require('node:assert/strict');
test(async(open,url)=>{
 const p=await open(),d='digraph fixture {alpha->beta}', read=p=>p.evaluate(()=>GraphvizOnline.editor.getValue());await p.shot('baseline');
 await p.act('#editor .ace_content');await p.keyboard.press('Control+,');await p.waitForSelector('#ace_settingsmenu');
 console.log(await p.locator('#ace_settingsmenu select').evaluateAll(els=>els.map(el=>[el.id,el.value])));await p.locator('#ace_settingsmenu select').nth(1).selectOption({label:"Monokai"});await p.waitForTimeout(300);console.log('theme',await p.evaluate(()=>GraphvizOnline.editor.getTheme()));await p.keyboard.press('Escape');
 const m=await open(320,480);await m.shot('baseline-320');
 for(let href of ['?raw='+encodeURIComponent(d),'#'+encodeURIComponent(d),'?url='+encodeURIComponent(url+'README.md'),'/?engine=neato&format=plain'.slice(1)]){let tab=await open(1440,900,url+href);console.log(href,(await read(tab)).slice(0,48),(await tab.locator('#review').innerText()).slice(0,40));}
},'input/product').catch(e=>{console.error(e);process.exitCode=1});
