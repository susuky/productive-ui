export async function run(r) {
  const p = r.recipientPage;
  await p.getByRole('button',{name:'搜尋工作區',exact:true}).click();
  await p.getByRole('combobox',{name:'搜尋與指令',exact:true}).fill(r.dailyTitle);
  await p.getByRole('option').filter({hasText:r.dailyTitle}).click();
  await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
  const imported = {title:await p.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),text:await p.getByRole('textbox',{name:'筆記內容',exact:true}).innerText()};
  r.fs.writeFileSync(r.path.join(r.root,r.ev,'recipient-imported-daily-full.json'),JSON.stringify(imported,null,2));
  r.log('recipient-daily-exact',{title:imported.title===r.dailyFinalExpected.title,text:imported.text===r.dailyFinalExpected.text});
  await r.snap(p,'046-recipient-daily-intact');
  await p.getByRole('button',{name:'快速記錄 · 草稿',exact:true}).click();
  const draft=p.getByRole('dialog',{name:'快速記錄',exact:true});
  await draft.waitFor();
  const text=await draft.getByRole('textbox',{name:'快速記錄內容',exact:true}).inputValue();
  r.fs.writeFileSync(r.path.join(r.root,r.ev,'recipient-original-draft-ui-full.txt'),text);
  r.log('recipient-draft-full-exact',text===r.draftValue);
  await r.download(p,draft.getByRole('link',{name:'下載 original-unsaved-draft-attachment.txt',exact:true}),'recipient-original-draft-ui.txt');
  await r.snap(p,'047-recipient-original-draft');
  await draft.getByRole('button',{name:'關閉',exact:true}).click();
  await p.getByRole('button',{name:'設定',exact:true}).click();
  await p.getByRole('button',{name:'匯出工作空間',exact:true}).click();
  await r.nativeSave('recipient-imported.zip');
  await p.waitForTimeout(2500);
  r.log('recipient-imported-export-settled',r.fs.statSync(r.path.join(r.root,r.ev,'exports/recipient-imported.zip')).size);
  r.recipientTitle='週六修繕｜晚班回覆與下一班交接';
  r.recipientParagraphs=[
    '今晚沿用入口確認與回訪安排，先把已回覆的居民和仍未回覆的居民分開記錄。Mei 於十八點半聯絡，開場先問對方方便用電話還是文字回覆，再請對方描述回家後實際做的一個保養動作。',
    '收到門寬與電梯時段後，將數值、確認時間及負責人寫回原入口紀錄。若西側入口仍需調整，保留兩張桌的位置，交接時附上現場照片，讓下一班看得到尚未定案的原因。',
    '十九點整理回覆名單，逐筆標上下一步和承接人。未回覆的居民明晚再聯絡一次；已確認的資訊沿用原紀錄，下一班只補上新收到的結果。'
  ];
  await p.getByRole('button',{name:'新增筆記',exact:true}).click();
  await p.getByRole('textbox',{name:'筆記標題',exact:true}).fill(r.recipientTitle);
  const body=p.getByRole('textbox',{name:'筆記內容',exact:true});
  await body.click();
  for(let i=0;i<r.recipientParagraphs.length;i++) {await p.keyboard.insertText(r.recipientParagraphs[i]);if(i<r.recipientParagraphs.length-1)await p.keyboard.press('Enter');}
  await p.waitForTimeout(1600);
  r.recipientNewUrl=p.url();
  const before={url:p.url(),title:await p.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),text:await body.innerText(),html:await body.innerHTML()};
  await r.snap(p,'048-recipient-continued-useful-work');
  await p.reload();
  await p.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor();
  const after={url:p.url(),title:await p.getByRole('textbox',{name:'筆記標題',exact:true}).inputValue(),text:await p.getByRole('textbox',{name:'筆記內容',exact:true}).innerText(),html:await p.getByRole('textbox',{name:'筆記內容',exact:true}).innerHTML()};
  r.fs.writeFileSync(r.path.join(r.root,r.ev,'recipient-new-work-full.json'),JSON.stringify({expectedParagraphs:r.recipientParagraphs,before,after},null,2));
  r.log('recipient-new-work-reload-exact',{title:before.title===after.title,text:before.text===after.text});
  await p.getByRole('button',{name:'所有筆記',exact:true}).click();
  await p.getByRole('button').filter({hasText:r.recipientTitle+' 收件匣'}).click();
  r.log('recipient-new-work-leave-return-exact',(await p.getByRole('textbox',{name:'筆記內容',exact:true}).innerText())===before.text);
  await r.snap(p,'049-recipient-returned-work');
  await p.getByRole('button',{name:'設定',exact:true}).click();
  await p.getByRole('button',{name:'匯出工作空間',exact:true}).click();
  await r.nativeSave('recipient-after-useful-work.zip');
  await p.waitForTimeout(2500);
  r.log('recipient-final-export-settled',r.fs.statSync(r.path.join(r.root,r.ev,'exports/recipient-after-useful-work.zip')).size);
}
