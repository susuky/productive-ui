await p.getByRole('button',{name:'kanso 筆記總覽',exact:true}).click();
await p.getByRole('textbox',{name:'搜尋全部知識'}).fill('下次工作坊分工');
await p.getByText(newTitle,{exact:true}).filter({visible:true}).click();
const inheritedText=await p.getByRole('textbox',{name:'筆記內容',exact:true}).innerText();
save('recipient-a-inherited-full-note.txt',inheritedText);
await p.getByText(coldNewAppend,{exact:true}).filter({visible:true}).click();
await p.keyboard.press('Control+End');await p.keyboard.press('Enter');
globalThis.aAppend='收件端 A 接續（403）：值班者先把入口的三個待回覆欄位抄到現場觀察單，再依原材料表點收零件托盤。今天的交接重點是記錄誰已回覆、誰仍待聯絡，量測值保持空白直到場地方提供正式位置。';
await p.keyboard.insertText(aAppend);
ledger.push({noteId:newId,operation:'recipient-a-append-inherited-full-note',after:aAppend});
globalThis.aTitle='現場值班｜入口觀察與回覆整理（403-A）';
globalThis.aParagraphs=['這份值班單接續下次工作坊的分工清單。下一班先核對入口、材料與回訪三項準備，完成一項就留下日期與負責人；尚未回覆的資料保留空白，交接時把問題說清楚。','入口觀察','開門前由佩如站在門內，阿澄推著實際工具車走到第三桌旁。沿途記錄停下、轉向與側身的位置，照片拍攝時一併留下門框與地面標記，讓回覆的人知道量測的是哪一段。','場地方的正式回覆需要包含門框淨寬、門檻高度與最窄轉角。收到回覆後，先對照照片確認位置，再把數字寫回工作方案；若兩份紀錄的位置不同，先約同一個位置重新量測。','材料點收','先依原材料表核對十二個零件托盤、十二塊棉布與兩瓶木工膠。已使用的耗材另外記下數量與用途，保留原採買欄位，讓下次補料能看見本場消耗。特殊螺絲分盒收納，盒外標示25mm或40mm。','收尾時將物件卡、兩張照片與下一個保養動作放在一起。佩如在下週一聯絡仍有鬆動或異音的居民，先問實際使用情況，再決定需要補拍照片或安排示範。','交接給下一班：先閱讀完整分工清單與本張觀察單，核對未回覆欄位，接著再新增當天的進展。原草稿與附件保留在快速記錄，等量測資料齊全後一起整理。'];
await p.getByRole('button',{name:'新增筆記',exact:true}).click();
await p.getByRole('textbox',{name:'筆記標題'}).fill(aTitle);
await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();
for(let i=0;i<aParagraphs.length;i++){if(i)await p.keyboard.press('Enter');await p.keyboard.insertText(aParagraphs[i]);}
globalThis.aId=new URL(p.url()).searchParams.get('note');
for(const h of ['入口觀察','材料點收']){await p.getByText(h,{exact:true}).filter({visible:true}).click();await p.getByRole('combobox',{name:'段落樣式'}).selectOption({label:'標題'});}
ledger.push({noteId:aId,operation:'recipient-a-new-complete-work-note',title:aTitle,paragraphs:aParagraphs,headings:['入口觀察','材料點收']});
await p.getByRole('button',{name:'快速記錄 · 草稿',exact:true}).click();
const priorDraft=await p.getByRole('textbox',{name:'快速記錄內容'}).inputValue();
globalThis.aDraftAppend='收件端 A 草稿（403）：等待場地方確認照片上的量測位置；回覆到齊後，交給下一班一起補入正式觀察單。';
await p.getByRole('textbox',{name:'快速記錄內容'}).press('Control+End');await p.keyboard.press('Enter');await p.keyboard.insertText(aDraftAppend);
ledger.push({draftKey:original.captureDrafts[0].key,operation:'recipient-a-append-inherited-draft',after:aDraftAppend});
save('human-work-ledger.json',ledger);await snap(p,'69-recipient-a-working-draft');
await p.getByRole('button',{name:'關閉',exact:true}).click();await snap(p,'70-recipient-a-complete-new-work');
save('recipient-a-work-proof.json',{inheritedComplete:inheritedText===fs.readFileSync(path.join(E,'cold-new-note-full.txt'),'utf8'),draftInheritedComplete:priorDraft===offline.captureDrafts[0].data.text,newId:aId,title:aTitle,fullText:await p.getByRole('textbox',{name:'筆記內容',exact:true}).innerText()});
return {aId,aTitle,inheritedComplete:inheritedText===fs.readFileSync(path.join(E,'cold-new-note-full.txt'),'utf8'),draftInheritedComplete:priorDraft===offline.captureDrafts[0].data.text};
