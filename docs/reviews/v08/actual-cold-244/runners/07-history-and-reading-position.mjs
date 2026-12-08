import { withProduct, capture, save } from './review-runtime.mjs';
await withProduct('atlas',async(page)=>{
 try{
  await page.getByRole('link',{name:'Workouts',exact:true}).click();await page.waitForTimeout(500);await capture(page,'07-atlas-history-desktop');
  await page.getByRole('button',{name:'07 2026-12 Cold205 — low-bar squat progression Barbell Squat 3 sets logged',exact:true}).click();await page.waitForTimeout(500);await capture(page,'07-atlas-completed-reopened');
  await page.getByRole('button',{name:'Workout notes',exact:true}).click();const notes=page.getByRole('textbox',{name:'Workout notes',exact:true});console.log(JSON.stringify({persistedSessionNote:(await notes.inputValue()).includes('睡眠正常，最後一組動作穩定。')}));await notes.click();await notes.press('Control+End');await capture(page,'07-atlas-notes-cold-reopened');await page.getByRole('dialog',{name:'Workout notes',exact:true}).getByRole('button',{name:'Close',exact:true}).click();
  await page.getByRole('button',{name:'Back to list',exact:true}).click();await page.getByRole('button',{name:'01 2026-12 Lower A — the quiet rack before sunrise Barbell Squat · Romanian Deadlift · Dumbbell Rear Lunge · Dumbbell Standing Calf Raise 13 sets logged',exact:true}).click();await page.waitForTimeout(500);await capture(page,'07-atlas-prior-completed-workout');
  await page.getByRole('button',{name:'Analyze Barbell Squat',exact:true}).click();await page.waitForTimeout(500);await capture(page,'07-atlas-squat-analysis');
 }catch(e){await capture(page,'07-atlas-error');throw e;}
},{prefix:'07'});
await withProduct('kanso',async(page)=>{
 try{
  await capture(page,'07-kanso-long-note-cold-reopened');console.log(JSON.stringify({persistedLongNoteEdit:(await page.getByRole('textbox',{name:'筆記內容',exact:true}).innerText()).includes('報到桌先向內轉二十度')}));
  await page.setViewportSize({width:390,height:667});await page.getByRole('button',{name:'開啟導覽',exact:true}).click();await capture(page,'07-kanso-phone-navigation');
  await page.getByRole('button',{name:'命令面板',exact:true}).click();await page.getByRole('combobox',{name:'搜尋與指令',exact:true}).fill('收尾清單');await page.waitForTimeout(500);await capture(page,'07-kanso-phone-search-results');
  let t=Date.now();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('[aria-label="筆記標題"]')?.value==='十二月工作坊｜收尾清單'&&document.querySelector('[aria-label="筆記內容"]')?.textContent.includes('報到動線'));console.log(JSON.stringify({phoneNoteSwitchReadyMs:Date.now()-t}));await page.waitForTimeout(600);await capture(page,'07-kanso-phone-created-note-reopened');console.log(JSON.stringify({persistedCompletedItem:await page.getByRole('checkbox',{name:'清點延長線與插座',exact:true}).isChecked()}));
  await page.setViewportSize({width:1440,height:960});await page.keyboard.press('Control+k');await page.getByRole('combobox',{name:'搜尋與指令',exact:true}).fill('螺絲起子');await page.waitForTimeout(500);await capture(page,'07-kanso-deep-search-results');
  t=Date.now();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('[aria-label="筆記標題"]')?.value==='河岸修繕工作坊｜十二月計畫'&&document.querySelector('[aria-label="筆記內容"]')?.textContent.includes('螺絲起子'));console.log(JSON.stringify({deepNoteSwitchReadyMs:Date.now()-t}));await page.waitForTimeout(1200);await capture(page,'07-kanso-deep-reading-before-close');
  await save('07-kanso-reading-position.json',await page.evaluate(()=>({url:location.href,windowY:scrollY,scrollContainers:[...document.querySelectorAll('*')].filter(e=>e.scrollTop>0).map(e=>({tag:e.tagName,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),top:e.scrollTop,height:e.clientHeight,total:e.scrollHeight})),matchingParagraph:[...document.querySelectorAll('p')].filter(e=>e.textContent.includes('螺絲起子')).map(e=>({text:e.textContent,rect:{y:e.getBoundingClientRect().y,height:e.getBoundingClientRect().height}}))})));
 }catch(e){await capture(page,'07-kanso-error');throw e;}
},{prefix:'07'});
