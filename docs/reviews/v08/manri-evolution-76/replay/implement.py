from pathlib import Path
import shutil,re,json,datetime
root=Path('docs/studies/plain-brief-photography/refinement-6')
if not root.exists():shutil.copytree('docs/studies/plain-brief-photography/refinement-5',root)
source=Path('docs/reviews/v08/manri-evolution-76/composition-a')
for n in ['index.html','style.css','app.js']:
 text=(source/n).read_text().replace('../../../../studies/plain-brief-photography/refinement-5/assets/','assets/').replace('../../../../studies/plain-brief-photography/refinement-5/credits.html','credits.html').replace('composition76a','refinement6')
 (root/n).write_text(text)
html=(root/'index.html').read_text()
html=html.replace('<script src="app.js?v=refinement6" defer></script>','<script src="app.js?v=refinement6" defer></script><script src="offline.js" defer></script>')
html=html.replace('MANRI STUDIO</span>','MANRI · TAINAN</span>')
html=html.replace('概念方案・金額均為新臺幣。<br>人數或用途不同，可以在詢問中討論。','概念方案・新臺幣')
html=html.replace('拍攝可以從台南的一段散步開始，也可以就在熟悉的家或工作室。聊聊近況、做一件平常的事，讓畫面跟著你發生。','在台南，從騎樓下的光走進巷口，再回到熟悉的家或工作桌。拍攝提案跟著你的生活安排：開店前整理陶器、家人一起吃點心，或在午後散步時留下肖像。')
html=html.replace('台南戶外散步</option>','台南街巷／騎樓</option>')
html=html.replace('慢日為概念品牌。你可以完整整理、保存與下載需求；本頁的操作結果是詢問草稿。','慢日為概念品牌。需求保存在此瀏覽器；交付時由你指定接收者，並在郵件或分享應用程式完成送出。')
html=html.replace('<button id="copy-inquiry" class="button secondary" type="button">複製詢問內容 <span aria-hidden="true">↗</span></button>','<div class="outbound-actions"><button id="open-handoff" class="button primary" type="button">交付詢問 <span aria-hidden="true">↗</span></button><button id="copy-inquiry" class="button secondary" type="button">複製詢問內容 <span aria-hidden="true">↗</span></button></div>')
handoff='''<dialog id="handoff-dialog" aria-labelledby="handoff-title"><div class="dialog-top"><h2 id="handoff-title">交付詢問</h2><button type="button" id="close-handoff" aria-label="關閉交付詢問">關閉 <span aria-hidden="true">×</span></button></div><div class="handoff-body"><form id="handoff-form"><label for="recipient">接收者 Email<input id="recipient" name="recipient" type="email" autocomplete="off" required placeholder="攝影師或合作夥伴的信箱"></label><p class="handoff-hint">由你指定接收者。開啟後，在郵件程式確認並送出。</p><div class="handoff-actions"><button class="button primary" id="email-inquiry" type="submit">開啟郵件草稿 <span aria-hidden="true">↗</span></button><button class="text-button" id="download-email" type="button">下載郵件草稿 .eml ↓</button></div></form><button class="button secondary" id="share-inquiry" type="button" hidden>系統分享完整詢問 <span aria-hidden="true">↗</span></button><p id="handoff-status" role="status" aria-live="polite"></p><a id="mail-draft-link" hidden></a></div></dialog>
'''
html=html.replace('<div id="toast"',handoff+'<div id="toast"')
(root/'index.html').write_text(html)
css=(root/'style.css').read_text()
css+='''
/* Evolution76: the working field leads; complete plans follow their text size. */
.site-header .wordmark{border-inline-start:3px solid var(--accent);padding-inline-start:12px;letter-spacing:3px}
.site-header .wordmark span{letter-spacing:.5px}
.hero-copy>.eyebrow{border-top:2px solid var(--accent);padding-top:14px;max-width:26em}
.services.section{padding-top:2.5rem}
.services .section-heading{align-items:baseline;margin-bottom:1.25rem;gap:1rem}
.services .section-heading .section-intro{margin-top:.5rem;padding:0;line-height:1.6}
.plan-heading{display:grid;grid-template-columns:auto 1fr;gap:0 .75rem;align-items:baseline}
.plan-heading .table-num{font-size:1.25rem;margin:0}
.plan-heading h3{font-size:1.4rem}.plan-heading .service-en{grid-column:2;font-size:1.125rem}
.plan-price{margin:.75rem 0 1rem}
.outbound-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.outbound-actions .button{flex:1 1 12em;min-width:0;overflow-wrap:anywhere;gap:16px}
#handoff-dialog{width:min(38rem,calc(100% - 24px))}
#handoff-dialog .dialog-top{position:sticky;top:0;background:var(--paper);z-index:2}
#handoff-dialog .dialog-top h2{font-size:1.25rem;line-height:1.4;letter-spacing:0}
#handoff-dialog .dialog-top button{flex:none;gap:8px}
.handoff-body{padding:24px}
.handoff-hint{font-size:.8125rem;line-height:1.7;color:var(--muted);margin:12px 0 20px}
.handoff-actions{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center}
.handoff-actions .button{flex:1 1 14em;min-width:0;gap:16px}
#share-inquiry{width:100%;margin-top:20px;gap:16px}
#handoff-status{font-size:.875rem;line-height:1.7;overflow-wrap:anywhere;margin-top:16px;color:var(--green)}
#handoff-status:empty{display:none}
#handoff-status.error{color:#9d291d}
@media(max-width:600px){.hero-copy>.eyebrow{border-top:0;padding-top:0}.site-header .wordmark{padding-inline-start:7px;letter-spacing:2px}.site-header .wordmark span{letter-spacing:-.3px}.handoff-body{padding:18px}.services.section{padding-top:2rem}.service-plans{gap:2rem}}
'''
(root/'style.css').write_text(css)
js=(root/'app.js').read_text()
js=js.replace("outdoor:'台南戶外散步'","outdoor:'台南街巷／騎樓'")
start=js.index('function inquiryText(){')
end=js.index('function summaryLine(',start)
js=js[:start]+r'''function inquiryText(){
 const s=services[draft.service];
 const selected=draft.references.map(id=>photos.find(p=>p.id===id)).map((p,i)=>(i+1)+'. '+p.title+'（'+categoryNames[p.category]+' / '+p.id+'）\n   概念影像・攝影 '+p.creator+'\n   '+p.source).join('\n')||'尚未選擇';
 const clothes={portrait:'1 套',family:'1–2 套',brand:'2–3 套'};
 const usage=draft.service==='brand'?'自有品牌網站與社群':'個人使用';
 return ['慢日攝影｜詢問草稿','姓名：'+(draft.name||'待填'),'聯絡方式：'+(draft.contact||'待填'),'方案：'+(s?s.name+' / '+serviceQuote(s)+' / '+s.minutes+' 分鐘 / '+s.images+' 張精修':'一起討論'),'方案人數／服裝：'+(s?s.people+' / '+clothes[draft.service]:'待討論'),'方案使用範圍：'+(s?usage:'待討論'),'拍攝人數：'+(draft.people?draft.people+' 人':'待討論'),'希望月份：'+(draft.month||'未指定'),'指定日期：'+(draft.date||'未指定'),'時間安排：'+timingNames[draft.timing],'地點：'+(locationNames[draft.location]||'一起討論'),'照片用途：'+(draft.purpose||'待討論'),'拍攝方向（依收藏順序）：\n'+selected,'想法與需求：\n'+(draft.notes||'待補充'),'','方案皆含拍攝前討論、台南市區一處場景與照片色調調整；選片後 14 個工作天交付。妝髮、付費場地、加購照片及廣告投放用途，另列需求討論。','','慢日為概念品牌；參考影像為授權概念選輯。此文件為詢問草稿。'].join('\n');
}
''' + js[end:]
insert=r'''
const handoffDialog=$('handoff-dialog'),recipient=$('recipient');
let sharing=false;
function handoffStatus(message,error=false){$('handoff-status').textContent=message;$('handoff-status').classList.toggle('error',error);}
function inquirySubject(){return '拍攝詢問｜'+(draft.purpose||draft.name||'慢日 MANRI');}
function downloadFile(contents,type,name){
 const blob=new Blob([contents],{type}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function utf8Base64(text){
 const bytes=new TextEncoder().encode(text);let binary='';
 for(let i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
 return btoa(binary);
}
function base64Lines(text){return utf8Base64(text).match(/.{1,76}/g).join('\r\n');}
function emailDraft(){
 const boundary='manri-inquiry-draft';
 return ['To: '+recipient.value.trim(),'Subject: =?UTF-8?B?'+utf8Base64(inquirySubject())+'?=','X-Unsent: 1','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',base64Lines(inquiryText()),'--'+boundary,'Content-Type: application/json; charset=UTF-8','Content-Disposition: attachment; filename="manri-inquiry.json"','Content-Transfer-Encoding: base64','',base64Lines(JSON.stringify(draft,null,2)),'--'+boundary+'--',''].join('\r\n');
}
$('open-handoff').addEventListener('click',()=>{
 handoffStatus('');$('share-inquiry').hidden=typeof navigator.share!=='function';
 handoffDialog.showModal();document.body.classList.add('dialog-open');recipient.focus({preventScroll:true});
});
$('close-handoff').addEventListener('click',()=>handoffDialog.close());
handoffDialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');$('open-handoff').focus({preventScroll:true});});
handoffDialog.addEventListener('click',event=>{if(event.target===handoffDialog){const r=handoffDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)handoffDialog.close();}});
$('handoff-form').addEventListener('submit',event=>{
 event.preventDefault();if(!recipient.reportValidity())return;
 const link=$('mail-draft-link');
 link.href='mailto:'+encodeURIComponent(recipient.value.trim()).replace('%40','@')+'?subject='+encodeURIComponent(inquirySubject())+'&body='+encodeURIComponent(inquiryText().replace(/\r?\n/g,'\r\n'));
 link.click();
 handoffStatus('完整郵件草稿已準備，並已要求瀏覽器開啟郵件程式。請在郵件程式確認後送出。');
});
$('download-email').addEventListener('click',()=>{
 if(!recipient.reportValidity())return;
 downloadFile(emailDraft(),'message/rfc822','manri-inquiry.eml');
 handoffStatus('已下載完整郵件草稿，內含詢問文字與原生 JSON 附件。可用郵件程式開啟後送出。');
});
$('share-inquiry').addEventListener('click',async()=>{
 if(sharing||typeof navigator.share!=='function')return;
 const text=inquiryText(),title=inquirySubject();
 const readable=new File([text],'manri-inquiry.txt',{type:'text/plain'});
 const native=new File([JSON.stringify(draft,null,2)],'manri-inquiry.json',{type:'application/json'});
 let payload={title,text};
 if(navigator.canShare?.({files:[readable,native]}))payload={title,text,files:[readable,native]};
 else if(navigator.canShare?.({files:[readable]}))payload={title,text,files:[readable]};
 sharing=true;$('share-inquiry').disabled=true;handoffStatus('');
 try{await navigator.share(payload);handoffStatus('已交給系統分享。請在你選定的應用程式確認交付；此處草稿繼續保留。');}
 catch(error){handoffStatus(error.name==='AbortError'?'分享未完成，草稿仍保留。':'未能開啟系統分享。可改用郵件、下載或複製。',error.name!=='AbortError');}
 finally{sharing=false;$('share-inquiry').disabled=false;}
});
'''
js=js.replace('function route(){',insert+'\nfunction route(){')
(root/'app.js').write_text(js)
sw=(root/'sw.js').read_text().replace('refinement-5','refinement-6').replace('refinement5','refinement6')
(root/'sw.js').write_text(sw)
(root/'credits.html').write_text((root/'credits.html').read_text().replace('refinement5','refinement6'))
(root/'README.md').write_text('''# MANRI — refinement6

A static, locally saved photography inquiry for the MANRI concept brand in Tainan. Open index.html directly, or serve this folder over HTTP. Licensed reference photographs and local fonts retain their original credits and licenses.

Complete service plans reflow sequentially with the actual text size. The gallery naturally reduces to one column when enlarged type needs it. The inquiry opens directly on working fields with its existing options in one compact header.

The ten form fields, ordered photograph references, schema and timestamps retain the manri-inquiry/v1 native contract. JSON download/import preserves a complete draft. Copy produces the complete multilingual inquiry, ordered photo IDs and source links, and plan conditions.

Delivery lets the user enter a recipient for a real mailto draft, download a complete .eml draft with a native JSON attachment, or use native Web Share where the browser provides it. The site supplies no studio mailbox or delivery backend. Opening a mail draft leaves sending to the user's mail application. A canceled share retains the inquiry.

HTTP use installs the folder's service worker for whole-browser offline reopening. All assets are bundled for local/offline use. The implementation decision, matched screenshots, native comparisons and replay scripts are recorded under docs/reviews/v08/manri-evolution-76 and evidence/v08/manri-evolution-76. Frozen5 and its sealed review remain unchanged.
''')
(root/'README.zh-TW.md').write_text('''# 慢日 MANRI — refinement6

台南獨立攝影概念品牌的作品方向、方案比較與完整詢問草稿。直接開啟 index.html，或以 HTTP 提供此資料夾。授權照片、字體與來源說明均隨檔保留。

方案隨實際文字大小重排為可順讀的完整內容；圖庫在放大文字時自然減為單欄。詢問頁以工作欄位起頭，草稿選項留在同一個精簡工具列。

保留全部十個原生表單欄位、依收藏順序排列的照片 ID、schema 與時間。草稿可完整複製、下載 JSON、匯入另一個瀏覽器，並在離線時繼續編輯。

交付由使用者指定接收者：可開啟真正的郵件草稿、下載附有完整 JSON 的 .eml 郵件檔，或在瀏覽器提供能力時使用系統分享。本頁不宣稱寄送成功；送出由使用者在選定的郵件或分享應用程式完成，取消分享會保留草稿。
''')
decision={'chosen':'A with the thin brick-red rule from B','reason':'The populated inquiry reads from editable fields to the right-hand preview. B gives the photograph greater desktop prominence but its left-hand preview competes with filling the brief. A preserves the stronger working hierarchy while the gallery uses intrinsic text-relative columns.','measuredShort390x480True2x':{'baselineFirstFieldY':679.796875,'chosenFirstFieldY':237.515625,'baselineGalleryColumns':'163.609px 163.609px','chosenGalleryColumns':'343.219px'},'completeData':'Both compositions were populated through the native chooser with photography-transfer-followup-export.json, all ten field values compared exactly.','sealedReview':'MANRI frozen5 remains 93; no score assigned to frozen6.','decidedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'references':['https://ui.oiloil.org/en/inspiration/web-design/','https://ui.oiloil.org/en/works/folio/','https://ui.oiloil.org/en/art-landing/','https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share','https://www.rfc-editor.org/rfc/rfc6068']}
Path('evidence/v08/manri-evolution-76/composition-decision.json').write_text(json.dumps(decision,ensure_ascii=False,indent=2))
print('Frozen6 candidate written; frozen5 untouched.')
