
await page.goto('http://127.0.0.1:37003/studies/plain-brief-pottery/refinement-10/app/',{waitUntil:'networkidle'});
await page.getByRole('button',{name:'資料管理',exact:true}).click();await page.getByText('移除示範資料',{exact:true}).click();await page.getByRole('button',{name:'確認移除',exact:true}).click();
await scale('empty');await page.getByRole('button',{name:'新增課程',exact:true}).click();await scale('course-form');
await helpers.textInput(page.locator('[name=title]'),inputs.P.course);await helpers.textInput(page.locator('[name=capacity]'),'2');await helpers.textInput(page.locator('[name=note]'),inputs.P.long);
await helpers.shot(label+'-form');await helpers.geometry(label+'-form');await page.locator('#submit-form').click();await scale('saved');
await page.getByRole('button',{name:'課程選項',exact:true}).click();await scale('options');await page.getByText('編輯課程',{exact:true}).click();await scale('edit');
const actual=await page.locator('[name=note]').inputValue();
const firstDifference=[...Array(Math.max(actual.length,inputs.P.long.length)).keys()].find(i=>actual[i]!==inputs.P.long[i]);
await page.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await helpers.textInput(page.locator('[name=note]'),inputs.P.long+'\n'+inputs.P.revisionNote);await page.locator('#submit-form').click();await scale('revised');
await page.getByRole('button',{name:'新增報名',exact:true}).click();await scale('student');
await helpers.textInput(page.locator('[name=name]'),inputs.P.student);await helpers.textInput(page.locator('[name=phone]'),'0912 500 218');await helpers.textInput(page.locator('[name=note]'),inputs.P.long+'\n聯絡信箱：'+inputs.P.contact);await page.locator('#submit-form').click();await scale('roster');
await helpers.shot(label+'-saved');await helpers.geometry(label+'-saved');
await page.getByRole('button',{name:'取消 '+inputs.P.student+' 的報名',exact:true}).click();await scale('cancelled');await page.getByRole('button',{name:'撤銷',exact:true}).click();await scale('undo');
await page.reload({waitUntil:'domcontentloaded'});await scale('offline-reload');await page.getByRole('button',{name:'資料管理',exact:true}).click();await scale('data-menu');await page.getByText('下載資料備份',{exact:true}).click();await page.waitForTimeout(150);
const file=fs.readdirSync(path.join(pub,'downloads')).filter(n=>n.includes(label)).at(-1),json=JSON.parse(fs.readFileSync(path.join(pub,'downloads',file),'utf8'));
const result={label,viewport:page.viewportSize(),two,exactAfterSave:actual===inputs.P.long,originalLength:inputs.P.long.length,actualLength:actual.length,firstDifference,originalTail:inputs.P.long.slice(-30),actualTail:actual.slice(-30),exportExact:json.classes.some(c=>c.note===inputs.P.long+'\n'+inputs.P.revisionNote),download:file};
fs.appendFileSync(path.join(pub,'matrix-results.jsonl'),JSON.stringify(result)+'\n');await context.setOffline(false);return result;