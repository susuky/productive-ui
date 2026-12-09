
R.switchLocale=async(b,wanted)=>{
 const p=b.page,origin=new URL(p.url()).origin;
 await p.goto(origin+'/#/settings/data');await p.getByRole('button',{name:/^(Preferences and permissions|偏好與權限|設定と権限)$/}).click();
 const language=p.locator('select').filter({has:p.locator('option[value="ja"]')});
 const options=await language.locator('option').evaluateAll(nodes=>nodes.map(n=>({value:n.value,text:n.textContent})));
 const locale=wanted==='zh'?options.find(v=>v.value.startsWith('zh')).value:wanted;
 await language.selectOption(locale);
 const save=(await p.getByRole('button').allTextContents()).find(v=>v.includes('Save display')||v.includes('儲存顯示')||(v.includes('表示')&&v.includes('保存')));
 if(!save)throw Error('Display Save button unavailable');await p.getByRole('button',{name:save.trim(),exact:true}).click();
 await p.waitForFunction(w=>document.documentElement.lang.startsWith(w),wanted);
 await p.reload();await p.waitForFunction(w=>document.documentElement.lang.startsWith(w),wanted);
 await p.locator('a[href="#/body/today"]:visible').first().click();await p.locator('.wellness-dashboard').waitFor();await R.pause(500);
 return {requested:wanted,storedHtmlLang:await p.locator('html').getAttribute('lang'),options};
};
const p=R.main.page;await p.evaluate(R.textTools.restoreText);await p.setViewportSize({width:1440,height:900});
const language=await R.switchLocale(R.main,'ja');await R.snap('17-after-health-japanese-settled');
const readAria=await p.locator('body').ariaSnapshot();
await p.getByRole('button',{name:'握力を記録',exact:true}).click();await R.snap('18-after-health-japanese-grip');
const formAria=await p.getByRole('dialog').ariaSnapshot();
await R.json('after-health-japanese-replay',{language,readAria,formAria});
await p.getByRole('dialog').getByRole('button',{name:'閉じる',exact:true}).click();
await R.switchLocale(R.main,'en');await p.goto(R.afterBenchmarkUrl);await p.getByRole('button',{name:'Workout notes',exact:true}).waitFor();
R.phase='after';return await new (Object.getPrototypeOf(async function(){}).constructor)('R',await R.fs.readFile(R.path.join(R.docs,'enlargement-suite.js'),'utf8'))(R);
