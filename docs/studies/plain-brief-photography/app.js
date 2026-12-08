(() => {
'use strict';
const KEY = 'manri.inquiry.v2';
const photos = [
{id:'tainan-alley',category:'family',title:'巷口的日常',description:'從熟悉的家門口出發，沿著有樹影的巷子慢慢走。把家人的步調、老屋與街坊的光，一起留在畫面裡。',mood:'台南街巷 · 自然光 · 日常步調',creator:'Sun Taro',source:'https://www.flickr.com/photos/sun_summer/17377483375/',alt:'台南老巷裡，長輩坐在門口，媽媽抱著孩子沿巷子走來',image:'assets/tainan-alley.jpg'},
{id:'family-kitchen',category:'family',title:'小小的世界',description:'和孩子做一件平常喜歡的事。手上的麵粉、專注的眼神，都是一家人的共同記憶。',mood:'日常活動 · 親子互動 · 家庭',creator:'Elina Fairytale',source:'https://www.pexels.com/photo/woman-playing-with-her-children-3806964/',alt:'媽媽與兩個孩子在廚房裡一起準備食物'},
{id:'family-breakfast',category:'family',title:'一起吃早餐',description:'把最熟悉的餐桌留進照片。一個擁抱、一段笑聲，平常的一天也能成為想一直記得的事。',mood:'家中光線 · 互動紀錄 · 家庭',creator:'Elina Fairytale',source:'https://www.pexels.com/photo/happy-mother-and-son-having-breakfast-at-home-3807560/',alt:'媽媽抱著孩子坐在家中餐桌旁，桌上有早餐與茶具'},
{id:'brand-hands',category:'brand',title:'手與土之間',description:'不只是一張面向鏡頭的照片。讓雙手、工具與工作中的表情，一起說出你的專業。',mood:'工作場域 · 創作細節 · 個人品牌',creator:'cottonbro studio',source:'https://www.pexels.com/photo/a-woman-doing-pottery-6693563/',alt:'陶藝創作者專注地塑造手中的陶土'},
{id:'brand-studio',category:'brand',title:'你正在做的事',description:'把工作空間也放進畫面。讓第一次認識你的人，看見作品背後的環境與投入。',mood:'環境肖像 · 品牌故事 · 個人品牌',creator:'cottonbro studio',source:'https://www.pexels.com/photo/a-woman-sitting-beside-the-the-ceramic-display-shelves-6692607/',alt:'陶藝創作者坐在擺滿陶器的工作室中'},
{id:'portrait-smile',category:'portrait',title:'自己的樣子',description:'讓一個微笑自然發生。光線乾淨，距離剛好，用輕鬆的表情記下現在的你。',mood:'明亮色調 · 自然表情 · 人像',creator:'Michael Dam',source:'https://unsplash.com/photos/closeup-photography-of-woman-smiling-mEZ3PoFGs_k',alt:'綁起深色頭髮的女子穿著珊瑚色上衣，迎著光微笑'},
{id:'portrait-sun',category:'portrait',title:'午後，剛剛好',description:'布幕把午後的光變得柔和。讓手與表情自由一點，留下此刻最有生命力的自己。',mood:'自然光 · 自由的姿態 · 人像',creator:'Zura Modebadze',source:'https://www.pexels.com/photo/alluring-woman-in-white-top-5457448/',alt:'穿白色上衣的女子舉起雙手，日光穿過身後的白色布幕'}
];
const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');
const services={portrait:{name:'個人人像',price:4800,minutes:60,images:12,people:'1 人',minPeople:1,maxPeople:1},family:{name:'家庭日常',price:6800,minutes:90,images:20,people:'2–5 人',minPeople:2,maxPeople:5},brand:{name:'個人品牌',price:9800,minutes:120,images:25,people:'1 人',minPeople:1,maxPeople:1}};
const categoryNames={portrait:'人像',family:'家庭',brand:'個人品牌'};
const timingNames={flexible:'時間彈性',weekday:'平日較方便',weekend:'週末較方便',fixed:'指定日期'};
const locationNames={outdoor:'台南街巷／騎樓',home:'自己的家',workplace:'工作室／工作場域',studio:'租借攝影棚'};
const fields=['service','people','month','date','timing','location','purpose','notes','name','contact'];
const blank=()=>({schema:'manri-inquiry/v2',studio:{...window.MANRI_STUDIO},service:'',people:'',month:'',date:'',timing:'flexible',location:'',purpose:'',notes:'',name:'',contact:'',references:[],clientReferences:[],updatedAt:null,savedAt:null});
let draft=blank(),filter='all',activePhoto=null,photoOpener=null,dirty=false,storageError=false,toastTimer=null,composing=false,previousImport=null,uploading=false;
const $=id=>document.getElementById(id);
const form=$('inquiry-form'),dialog=$('photo-dialog');
function cleanRecord(record){
  if(!record || !['manri-inquiry/v1','manri-inquiry/v2'].includes(record.schema)) throw new Error('請選擇慢日下載的 JSON 草稿。');
  const d=blank();
  if(record.studio){
    const studio={...window.MANRI_STUDIO,...record.studio};
    if(typeof studio.name!=='string'||!studio.name.trim()||typeof studio.email!=='string'||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studio.email))throw new Error('草稿的工作室收件設定不完整。');
    d.studio={...studio,name:studio.name.trim(),email:studio.email.trim()};
  }
  fields.forEach(k=>{d[k]=typeof record[k]==='string'?record[k]:'';});
  if(!services[d.service])d.service='';
  if(!timingNames[d.timing])d.timing='flexible';
  if(!locationNames[d.location])d.location='';
  d.references=[...new Set((Array.isArray(record.references)?record.references:[]).filter(id=>photos.some(p=>p.id===id)))];
  d.clientReferences=(Array.isArray(record.clientReferences)?record.clientReferences:[]).map(file=>({...file}));
  d.updatedAt=typeof record.updatedAt==='string'?record.updatedAt:null;
  d.savedAt=typeof record.savedAt==='string'?record.savedAt:null;
  return d;
}
try{const stored=localStorage.getItem(KEY)||localStorage.getItem('manri.inquiry.v1');if(stored)draft=cleanRecord(JSON.parse(stored));}catch(e){storageError=true;}
function hasContent(){return fields.some(k=>k!=='timing'&&draft[k])||draft.references.length>0||draft.clientReferences.length>0;}
function timeString(date){return new Date(date).toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit',hour12:false});}
function save({manual=false,edited=true,quiet=false}={}){
 const now=new Date().toISOString();
 if(edited)draft.updatedAt=now;
 const next={...draft};
 if(manual)next.savedAt=now;
 try{localStorage.setItem(KEY,JSON.stringify(next));draft=next;dirty=false;const recovered=storageError;storageError=false;if(!quiet||recovered)setSaveStatus(manual?'詢問草稿已保存':'草稿已自動保存');else updateSaveButton();return true;}
 catch(e){dirty=true;storageError=true;setSaveStatus();return false;}
}
function updateSaveButton(){
 const saved=!dirty&&!storageError&&!!draft.updatedAt,button=$('save-draft');
 const fromStudio=location.hash==='#inquiry?from=studio';
 const label=button.querySelector('.save-label'),text=fromStudio?'加入追蹤':saved?'已存':'儲存';
 if(label.textContent!==text)label.firstChild.data=text;
 button.title=fromStudio?'儲存詢問並加入追蹤':saved?'已保存 · '+timeString(draft.updatedAt)+'；再次儲存':'儲存草稿';
 button.setAttribute('aria-label',fromStudio?'儲存詢問並加入追蹤':'儲存草稿');
}
function setSaveStatus(message){
 updateSaveButton();
 const status=$('save-status');
 status.classList.toggle('error',storageError);
 if(storageError)status.textContent='瀏覽器儲存失敗。內容仍保留，可重試儲存或下載草稿。';
 else if(message)status.textContent=message+(draft.updatedAt?' · '+timeString(draft.updatedAt):'');
 else if(draft.updatedAt)status.textContent='已載入保存的草稿 · '+timeString(draft.updatedAt);
 else status.textContent='尚未開始填寫';
 const inquiryLabel=hasContent()?'繼續詢問':'詢問拍攝';
 document.querySelector('.inquiry-link').setAttribute('aria-label',inquiryLabel);
 document.querySelectorAll('.inquiry-full-label,.inquiry-short-label').forEach(label=>label.textContent=inquiryLabel);
 $('draft-indicator').textContent=hasContent()?'●':'↗';
}
function toast(message){
 clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,2600);
}
function filteredPhotos(){
 if(filter==='saved')return draft.references.map(id=>photos.find(p=>p.id===id)).filter(Boolean);
 return photos.filter(p=>filter==='all'||p.category===filter);
}
function createCard(p){
 const item=document.createElement('article');item.className='photo-card'+(['family-breakfast','brand-studio'].includes(p.id)?' landscape':'');item.dataset.photo=p.id;
 const open=document.createElement('button');open.type='button';open.className='image-opener';open.dataset.openPhoto=p.id;open.setAttribute('aria-label','查看作品方向：'+p.title);
 const img=document.createElement('img');img.src=photoSource(p);img.alt=p.alt;img.width=800;img.height=1000;img.loading='lazy';open.append(img);
 const arrow=document.createElement('span');arrow.className='photo-open';arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');open.append(arrow);
 const caption=document.createElement('div');caption.className='card-caption';
 const names=document.createElement('div');const heading=document.createElement('h3');heading.textContent=p.title;
 const category=document.createElement('span');category.className='card-category';category.textContent=categoryNames[p.category];names.append(heading,category);
 const fav=document.createElement('button');fav.type='button';fav.className='save-card';fav.dataset.savePhoto=p.id;const isSaved=draft.references.includes(p.id);fav.setAttribute('aria-pressed',String(isSaved));fav.setAttribute('aria-label',(isSaved?'取消收藏：':'收藏：')+p.title);fav.textContent=isSaved?'♥':'♡';
 caption.append(names,fav);item.append(open,caption);return item;
}
function renderGallery(){
 $('gallery').replaceChildren(...filteredPhotos().map(createCard));
 $('empty-gallery').hidden=filteredPhotos().length>0;
 $('saved-count').textContent=draft.references.length;
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
}
function setFilter(next){filter=next;renderGallery();}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.filter)));
$('show-all').addEventListener('click',()=>setFilter('all'));
function togglePhoto(id,source){
 const had=draft.references.includes(id);
 draft.references=had?draft.references.filter(v=>v!==id):[...draft.references,id];
 const ok=save();
 renderGallery();renderSelected();renderSummary();
 if(dialog.open && !photoOpener?.closest('.hero') && filter==='saved' && had){const remaining=filteredPhotos();if(remaining.length){activePhoto=remaining[0].id;renderPhoto();$('close-photo').focus();}else{dialog.close();toast(ok?'已移除收藏':'儲存失敗，內容留在本頁');}return;}
 if(dialog.open){updatePhotoSave();$('photo-feedback').textContent=ok?(had?'已從詢問草稿移除':'已收藏，會保留在詢問草稿中'):'收藏已留在本頁；瀏覽器儲存失敗，可回草稿下載。';}
 else{toast(ok?(had?'已移除收藏':'已收藏至詢問草稿'):'儲存失敗，內容留在本頁');if(source){const replacement=document.querySelector('[data-save-photo="'+id+'"]');if(replacement)replacement.focus();else document.querySelector('[data-filter="'+filter+'"]').focus();}}
}
document.addEventListener('click',event=>{
 const photo=event.target.closest('[data-open-photo]');
 if(photo){openPhoto(photo.dataset.openPhoto,photo);return;}
 const saveButton=event.target.closest('[data-save-photo]');
 if(saveButton){togglePhoto(saveButton.dataset.savePhoto,saveButton);return;}
 const choose=event.target.closest('[data-choose-service]');
 if(choose){const edited=draft.service!==choose.dataset.chooseService;draft.service=choose.dataset.chooseService;save({edited});populateForm();renderSummary();location.hash='inquiry';return;}
});
function clientPhoto(id){return draft.clientReferences.find(file=>file.id===id);}
function viewerPhotos(){return clientPhoto(activePhoto)?draft.clientReferences:(photoOpener?.closest('.hero')?photos:filteredPhotos());}
function openPhoto(id,opener){
 activePhoto=id;photoOpener=opener;renderPhoto();
 if(!dialog.open){dialog.showModal();document.body.classList.add('dialog-open');}
 $('close-photo').focus();
}
function updatePhotoSave(){const yes=draft.references.includes(activePhoto);$('save-photo').textContent=yes?'♥ 已收藏 · 點此移除':'♡ 收藏這個拍攝方向';$('save-photo').setAttribute('aria-pressed',String(yes));}
function renderPhoto(){
 const file=clientPhoto(activePhoto);
 if(file){
  $('detail-image').src=file.dataUrl;$('detail-image').alt=file.name;
  $('photo-category').textContent='自備參考照片';$('photo-title').textContent=file.name;
  $('photo-description').textContent=file.width+' × '+file.height+' px · '+file.size.toLocaleString()+' bytes';
  $('photo-mood').textContent=(file.type||'未標示格式')+' · '+new Date(file.lastModified).toLocaleDateString('zh-TW');
  $('use-photo').firstElementChild.textContent='下載原檔';$('use-photo').lastElementChild.textContent='↓';
  $('save-photo').textContent='移除這張參考照片';$('save-photo').removeAttribute('aria-pressed');
  $('photo-feedback').textContent='';
  const i=draft.clientReferences.findIndex(p=>p.id===file.id);
  $('photo-position').textContent=String(i+1).padStart(2,'0')+' / '+String(draft.clientReferences.length).padStart(2,'0');
  $('previous-photo').disabled=i===0;$('next-photo').disabled=i===draft.clientReferences.length-1;
  return;
 }
 $('use-photo').firstElementChild.textContent='用這個方向詢問';$('use-photo').lastElementChild.textContent='↗';
 const p=photos.find(v=>v.id===activePhoto);if(!p)return;
 $('detail-image').src=photoSource(p);$('detail-image').alt=p.alt;
 $('photo-category').textContent=categoryNames[p.category];$('photo-title').textContent=p.title;$('photo-description').textContent=p.description;$('photo-mood').textContent=p.mood;
 $('photo-feedback').textContent='';
 const list=viewerPhotos(),idx=list.findIndex(v=>v.id===p.id);
 $('photo-position').textContent=String(idx+1).padStart(2,'0')+' / '+String(list.length).padStart(2,'0');
 $('previous-photo').disabled=idx<=0;$('next-photo').disabled=idx<0||idx>=list.length-1;
 updatePhotoSave();
}
$('save-photo').addEventListener('click',()=>clientPhoto(activePhoto)?removeClientPhoto(activePhoto):togglePhoto(activePhoto));
$('use-photo').addEventListener('click',()=>{
 const file=clientPhoto(activePhoto);if(file){downloadOriginal(file);return;}
 const p=photos.find(v=>v.id===activePhoto);
 const edited=!draft.references.includes(p.id)||draft.service!==p.category;
 if(!draft.references.includes(p.id))draft.references.push(p.id);
 draft.service=p.category;save({edited});renderGallery();populateForm();renderSummary();
 dialog.close();location.hash='inquiry';
});
$('import-button').addEventListener('click',()=>$('import-draft').click());
function placeDraftTools(){if($('draft-menu').open){const top=$('draft-menu').querySelector('summary').getBoundingClientRect().bottom+6;$('draft-menu').style.setProperty('--draft-menu-top',Math.max(12,Math.min(top,innerHeight-100))+'px');}}
$('draft-menu').addEventListener('toggle',placeDraftTools);new ResizeObserver(placeDraftTools).observe(document.querySelector('.inquiry-heading'));
$('draft-menu').addEventListener('keydown',e=>{if(e.key==='Escape'){$('draft-menu').open=false;$('draft-menu').querySelector('summary').focus();}});
document.addEventListener('click',e=>{if(!$('draft-menu').contains(e.target))$('draft-menu').open=false;});
$('close-photo').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');if(photoOpener?.isConnected)photoOpener.focus();else if(photoOpener?.dataset.clientReference){$('add-reference-images').focus();}else{const replacement=document.querySelector('#gallery [data-open-photo="'+activePhoto+'"]');(replacement||document.querySelector('[data-filter="'+filter+'"]')).focus();}});
function changePhoto(delta){const list=viewerPhotos();const i=list.findIndex(p=>p.id===activePhoto);if(list[i+delta]){activePhoto=list[i+delta].id;renderPhoto();const button=$(delta<0?'previous-photo':'next-photo');if(button.disabled)$(delta<0?'next-photo':'previous-photo').focus();}}
$('previous-photo').addEventListener('click',()=>changePhoto(-1));$('next-photo').addEventListener('click',()=>changePhoto(1));
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();changePhoto(-1);}if(e.key==='ArrowRight'){e.preventDefault();changePhoto(1);}});
function syncTiming(){const fixed=draft.timing==='fixed';$('month-field').hidden=fixed;$('date-field').hidden=!fixed;}
function populateForm(){fields.forEach(k=>{$(k).value=draft[k];});syncTiming();renderSelected();setSaveStatus();}
function renderSelected(){
 const host=$('selected-refs');host.replaceChildren();
 const heading=document.createElement('div');heading.className='ref-label refs-heading';
 const label=document.createElement('span');label.textContent='參考照片';
 const add=document.createElement('button');add.type='button';add.id='add-reference-images';add.className='text-button';add.textContent=uploading?'加入中…':'加入照片';add.disabled=uploading;
 add.addEventListener('click',()=>$('reference-images').click());heading.append(label,add);host.append(heading);
 $('save-draft').disabled=uploading;
 function thumbnail(id,src,alt,removeAction,client=false){
  const box=document.createElement('div');box.className='ref-item';box.dataset.referenceId=id;
  const open=document.createElement('button');open.type='button';open.className='ref-open';open.dataset.openPhoto=id;open.setAttribute('aria-label','預覽參考照片：'+alt);
  if(client)open.dataset.clientReference=id;
  const img=document.createElement('img');img.src=src;img.alt=alt;open.append(img);
  const remove=document.createElement('button');remove.type='button';remove.className='ref-remove';remove.textContent='×';remove.setAttribute('aria-label','移除參考照片：'+alt);remove.addEventListener('click',removeAction);
  box.append(open,remove);host.append(box);
 }
 draft.references.forEach(id=>{
  const p=photos.find(p=>p.id===id);
  thumbnail(id,photoSource(p),p.title,()=>{draft.references=draft.references.filter(x=>x!==id);save();renderSelected();renderGallery();renderSummary();$('add-reference-images').focus();});
 });
 draft.clientReferences.forEach(file=>thumbnail(file.id,file.dataUrl,file.name,()=>removeClientPhoto(file.id),true));
}
function readReference(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onerror=()=>reject(new Error(file.name));
  reader.onload=()=>{
   const image=new Image();
   image.onerror=()=>reject(new Error(file.name));
   image.onload=()=>resolve({id:'client-'+crypto.randomUUID(),name:file.name,type:file.type,size:file.size,lastModified:file.lastModified,width:image.naturalWidth,height:image.naturalHeight,dataUrl:reader.result});
   image.src=reader.result;
  };
  reader.readAsDataURL(file);
 });
}
$('reference-images').addEventListener('change',async event=>{
 const files=Array.from(event.target.files);if(!files.length)return;
 uploading=true;renderSelected();
 try{
  const added=await Promise.all(files.map(readReference));
  draft.clientReferences.push(...added);
  const ok=save();renderSummary();
  toast(ok?'已加入 '+added.length+' 張參考照片':'照片保留在本頁；請下載草稿保存原檔。');
 }catch(error){toast('無法讀取照片：'+error.message);}
 finally{uploading=false;event.target.value='';renderSelected();}
});
function removeClientPhoto(id){
 const i=draft.clientReferences.findIndex(file=>file.id===id),wasOpen=dialog.open&&activePhoto===id;
 draft.clientReferences=draft.clientReferences.filter(file=>file.id!==id);save();renderSelected();renderSummary();
 if(wasOpen){
  if(draft.clientReferences.length){activePhoto=draft.clientReferences[Math.min(i,draft.clientReferences.length-1)].id;renderPhoto();$('close-photo').focus();}
  else dialog.close();
 }else $('add-reference-images').focus();
}
function downloadOriginal(file){
 const a=document.createElement('a');a.href=file.dataUrl;a.download=file.name;document.body.append(a);a.click();a.remove();
 $('photo-feedback').textContent='已下載原檔：'+file.name;
}
function clientReferenceText(){
 return draft.clientReferences.map((file,i)=>(i+1)+'. '+file.name+'（'+file.width+' × '+file.height+' px）').join('\n');
}
function serviceQuote(service){
 if(!service)return '待討論';
 const count=Number(draft.people);
 if(draft.people && (!Number.isInteger(count)||count<service.minPeople||count>service.maxPeople))return '洽詢報價（方案為 '+service.people+'）';
 return 'NT$ '+service.price.toLocaleString();
}
function inquiryText(){
 const s=services[draft.service];
 const selected=draft.references.map(id=>photos.find(p=>p.id===id)).map((p,i)=>(i+1)+'. '+p.title+'（'+categoryNames[p.category]+'）\n   概念影像・攝影 '+p.creator+'\n   '+p.source).join('\n')||'尚未選擇';
 const clothes={portrait:'1 套',family:'1–2 套',brand:'2–3 套'};
 const usage=draft.service==='brand'?'自有品牌網站與社群':'個人使用';
 const prepared=new Date(draft.updatedAt||Date.now()).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
 return ['慢日攝影｜拍攝詢問','整理日期：'+prepared,'','姓名：'+(draft.name||'待填'),'聯絡方式：'+(draft.contact||'待填'),'照片用途：'+(draft.purpose||'待討論'),'希望月份：'+(draft.month||'未指定'),'指定日期：'+(draft.date||'未指定'),'時間安排：'+timingNames[draft.timing],'地點：'+(locationNames[draft.location]||'一起討論'),'拍攝人數：'+(draft.people?draft.people+' 人':'待討論'),'','想法與需求：\n'+(draft.notes||'待補充'),'','方案：'+(s?s.name+' / '+serviceQuote(s)+' / '+s.minutes+' 分鐘 / '+s.images+' 張精修':'一起討論'),'方案人數／服裝：'+(s?s.people+' / '+clothes[draft.service]:'待討論'),'方案使用範圍：'+(s?usage:'待討論'),'','拍攝方向（依收藏順序）：\n'+selected,...(draft.clientReferences.length?['','自備參考照片（依加入順序）：\n'+clientReferenceText()]:[]),'','收件工作室：'+draft.studio.name+(draft.studio.demo?'（示範工作室）':''),'收件信箱：'+draft.studio.email,'','方案皆含拍攝前討論、台南市區一處場景與照片色調調整；選片後 14 個工作天交付。妝髮、付費場地、加購照片及廣告投放用途，另列需求討論。','','慢日為概念品牌；參考影像為授權概念選輯。此文件為詢問草稿。'].join('\n');
}
function inquirySheet(){
 const e=escStudio,s=services[draft.service],prepared=new Date(draft.updatedAt||Date.now()).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
 const fact=(label,value)=>'<div><dt>'+e(label)+'</dt><dd>'+e(value)+'</dd></div>';
 const references=draft.clientReferences.map((f,i)=>'<figure><img src="'+e(f.dataUrl)+'" alt="'+e(f.name)+'"><figcaption><b>參考 '+(i+1)+' · '+e(f.name)+'</b><span>'+f.width+' × '+f.height+' px</span><a href="'+e(f.dataUrl)+'" download="'+e(f.name)+'">下載原圖</a></figcaption></figure>').join('');
 const directions=draft.references.map(id=>photos.find(p=>p.id===id)).map(p=>'<li><strong>'+e(p.title)+'</strong> · '+e(categoryNames[p.category])+'<br><a href="'+e(p.source)+'">攝影 '+e(p.creator)+' · 影像來源</a></li>').join('');
 return '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(inquirySubject())+'</title><style>body{margin:0;background:#eee9df;color:#302d27;font:16px/1.7 system-ui,sans-serif}main{max-width:760px;margin:32px auto;padding:40px;background:#fffdf8}header{border-bottom:2px solid #934f36;padding-bottom:22px;margin-bottom:24px}header p{margin:0;color:#705e50}h1{font:500 30px/1.35 Georgia,serif;margin:12px 0}h2{font:500 23px/1.4 Georgia,serif;margin:28px 0 12px}dl{display:grid;grid-template-columns:1fr 1fr;gap:14px 28px}dl div{min-width:0}dt{font-size:14px;color:#705e50}dd{margin:2px 0 0;overflow-wrap:anywhere}.prose{white-space:pre-wrap;overflow-wrap:anywhere}.references{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0;min-width:0}figure img{width:100%;height:230px;object-fit:contain;background:#ece8df}figcaption b,figcaption span{display:block;overflow-wrap:anywhere}figcaption span{font-size:14px;color:#705e50}a{color:#80432e;text-underline-offset:3px}li{margin:12px 0}footer{border-top:1px solid #d4c8b9;margin-top:30px;padding-top:20px;font-size:14px}button{background:#87482f;color:white;border:0;padding:12px 18px;font:inherit;cursor:pointer}.print{margin-top:24px;text-align:right}@media(max-width:560px){main{margin:0;padding:22px}dl,.references{grid-template-columns:1fr}h1{font-size:26px}}@media print{body{background:white}main{margin:0;max-width:none;padding:0}.print{display:none}figure{break-inside:avoid}a{color:inherit}}</style><main><header><p>'+e(draft.studio.name)+' · 拍攝詢問 · '+e(prepared)+'</p><h1>'+e(draft.purpose||'一起討論拍攝')+'</h1><strong>'+e(draft.name||'待填姓名')+'</strong><p>'+e(draft.contact||'待填聯絡方式')+'</p></header><dl>'+fact('拍攝時間',[draft.date||draft.month||'未指定',timingNames[draft.timing]].filter(Boolean).join(' · '))+fact('地點',locationNames[draft.location]||'一起討論')+fact('拍攝人數',draft.people?draft.people+' 人':'待討論')+fact('方案',s?s.name+' · '+serviceQuote(s):'一起討論')+fact('方案內容',s?s.minutes+' 分鐘 · '+s.images+' 張精修 · '+s.people:'待討論')+fact('服裝與使用範圍',({portrait:'1 套',family:'1–2 套',brand:'2–3 套'}[draft.service]||'待討論')+' · '+(draft.service==='brand'?'自有品牌網站與社群':'個人使用'))+'</dl><section><h2>想法與需求</h2><p class="prose">'+e(draft.notes||'待補充')+'</p></section>'+(directions?'<section><h2>拍攝方向</h2><ol>'+directions+'</ol></section>':'')+(references?'<section><h2>自備參考照片</h2><div class="references">'+references+'</div></section>':'')+'<footer><p>收件工作室：'+e(draft.studio.name)+(draft.studio.demo?'（示範工作室）':'')+'<br>收件信箱：'+e(draft.studio.email)+'</p><p>方案皆含拍攝前討論、台南市區一處場景與照片色調調整；選片後 14 個工作天交付。妝髮、付費場地、加購照片及廣告投放用途，另列需求討論。</p><p>慢日為概念品牌；參考影像為授權概念選輯。此文件為詢問草稿。</p></footer><div class="print"><button onclick="window.print()">列印／存成 PDF</button></div></main></html>';
}
function summaryLine(label,value){const row=document.createElement('div');row.className='summary-line';const l=document.createElement('span');l.textContent=label;const v=document.createElement('strong');v.textContent=value;row.append(l,v);return row;}
function renderSummary(){
 const s=services[draft.service];
 const first=photos.find(p=>p.id===draft.references[0]);
 const visual=$('summary-photo');visual.replaceChildren();visual.hidden=!first;
 if(first){
  const image=document.createElement('img');image.src=photoSource(first);image.alt=first.alt;const caption=document.createElement('p');caption.textContent=first.title+' / '+categoryNames[first.category];visual.append(image,caption);
 }
 const host=$('summary');host.replaceChildren(summaryLine('拍攝方案',s?s.name:'一起討論'),summaryLine('方案費用',serviceQuote(s)),summaryLine('時間 / 精修',s?s.minutes+' 分鐘 / '+s.images+' 張':'選擇方案後顯示'),summaryLine('拍攝人數',draft.people?draft.people+' 人':'待討論'),summaryLine(draft.timing==='fixed'?'指定日期':'希望月份',draft.timing==='fixed'?(draft.date||'待填日期'):(draft.month||'時間彈性')),summaryLine('參考照片',draft.references.length+' 個方向'+(draft.clientReferences.length?' · '+draft.clientReferences.length+' 張原圖':'')));

 $('inquiry-text').value=inquiryText();
}
form.addEventListener('focusin',event=>{
 if(event.target.matches('input,select,textarea'))requestAnimationFrame(()=>event.target.scrollIntoView({block:'nearest',behavior:'instant'}));
});
form.addEventListener('input',event=>{
 if(!fields.includes(event.target.name)||draft[event.target.name]===event.target.value)return;
 draft[event.target.name]=event.target.value;dirty=true;
 const selection=event.target.tagName==='SELECT'||['number','month','date'].includes(event.target.type);
 save({quiet:!selection});
 if(selection){syncTiming();renderSummary();}
});
form.addEventListener('change',event=>{
 if(!fields.includes(event.target.name))return;
 const changed=draft[event.target.name]!==event.target.value;draft[event.target.name]=event.target.value;
 syncTiming();save({edited:changed});renderSummary();
});
form.addEventListener('compositionstart',()=>composing=true);form.addEventListener('compositionend',()=>composing=false);
form.addEventListener('keydown',e=>{if(e.key==='Enter'&&(composing||e.isComposing))e.preventDefault();});
form.addEventListener('submit',event=>{
 event.preventDefault();if(composing)return;
 const edited=fields.some(k=>draft[k]!==$(k).value);fields.forEach(k=>draft[k]=$(k).value);
 const saved=save({manual:true,edited});renderSummary();
 if(location.hash==='#inquiry?from=studio'){
  if(!saved){toast('儲存失敗，可在移轉草稿下載完整內容。');return;}
  if(!hasContent()){toast('請填寫拍攝詢問。');$('name').focus();return;}
  if(addStudioInquiry(draft)){location.hash='studio';}
  else toast('尚未加入追蹤，草稿已保留。請再按「加入追蹤」。');
  return;
 }
 toast(saved?'詢問草稿已保存':'儲存失敗，可在移轉草稿下載完整內容。');
});
function archiveFilename(extension){
 const parts=[draft.name,draft.purpose].map((value,index)=>Array.from(value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-')).slice(0,index?32:24).join('')).filter(Boolean);
 return 'manri-'+(parts.join('—')||'inquiry')+'-'+(draft.date||draft.month||new Date().toISOString().slice(0,10))+'.'+extension;
}
function draftFeedback(message,error=false){
 const status=$('export-status');status.textContent=message;status.classList.toggle('error',error);
 $('draft-menu').open=true;
 return status;
}
$('download-draft').addEventListener('click',()=>{
 const ok=save({edited:false});const content=JSON.stringify(draft,null,2);const blob=new Blob([content],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=archiveFilename('json');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 draftFeedback(ok?'已下載草稿，可在另一個裝置匯入。':'已下載目前的草稿；瀏覽器儲存失敗，下載檔保留全部內容。',!ok);
});
$('import-draft').addEventListener('change',async event=>{
 const file=event.target.files[0];if(!file)return;
 try{
  const imported=cleanRecord(JSON.parse(await file.text()));
  previousImport={...draft,references:[...draft.references],clientReferences:[...draft.clientReferences]};draft=imported;
  const ok=save({edited:false});populateForm();renderGallery();renderSummary();
  const status=draftFeedback(ok?'已匯入草稿。 ':'草稿已載入本頁，請下載保留。 ',!ok);
  const undo=document.createElement('button');undo.type='button';undo.className='text-button';undo.textContent='復原匯入';
  undo.addEventListener('click',()=>{
   draft=previousImport;previousImport=null;save({edited:false});populateForm();renderGallery();renderSummary();
   draftFeedback('已復原匯入。');$('import-button').focus();
  });
  status.append(undo);
 }
 catch(e){draftFeedback('無法匯入。請選擇慢日下載的 JSON 草稿。',true);}
 event.target.value='';$('import-button').focus({preventScroll:true});
});
$('copy-inquiry').addEventListener('click',async()=>{
 const text=inquiryText();
 try{await navigator.clipboard.writeText(text);$('copy-status').textContent='已複製完整詢問內容。';}
 catch(e){document.querySelector('.text-preview').open=true;$('inquiry-text').focus();$('inquiry-text').select();$('copy-status').textContent='詢問文字已選取，可以直接複製。';}
});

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
 const originals=draft.clientReferences.flatMap(file=>['--'+boundary,'Content-Type: '+(file.type||'application/octet-stream'),'Content-Disposition: attachment; filename*=UTF-8\'\''+encodeURIComponent(file.name).replace(/'/g,'%27'),'Content-ID: <'+file.id+'@manri>','Content-Transfer-Encoding: base64','',file.dataUrl.slice(file.dataUrl.indexOf(',')+1).match(/.{1,76}/g).join('\r\n')]);
 return ['To: '+draft.studio.email,'Subject: =?UTF-8?B?'+utf8Base64(inquirySubject())+'?=','X-Unsent: 1','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+boundary+'"','','--'+boundary,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',base64Lines(inquiryText()),'--'+boundary,'Content-Type: application/json; charset=UTF-8','Content-Disposition: attachment; filename="manri-inquiry.json"','Content-Transfer-Encoding: base64','',base64Lines(JSON.stringify(draft,null,2)),...originals,'--'+boundary+'--',''].join('\r\n');
}
$('open-handoff').addEventListener('click',()=>{
  save({edited:false});handoffStatus('');
  const hasOriginals=draft.clientReferences.length>0,mail=$('email-inquiry'),download=$('download-email');
  mail.firstChild.textContent=hasOriginals?'開啟文字郵件 ':'開啟郵件程式 ';
  mail.classList.toggle('primary',!hasOriginals);mail.classList.toggle('secondary',hasOriginals);
  download.classList.toggle('primary',hasOriginals);download.classList.toggle('secondary',!hasOriginals);
  document.querySelector('.handoff-actions').prepend(hasOriginals?download:mail);
  document.querySelector('.handoff-hint').textContent=hasOriginals?'郵件檔含完整詢問與 '+draft.clientReferences.length+' 張原圖。':'在郵件程式確認詢問內容後送出。';
  $('share-inquiry').hidden=typeof navigator.share!=='function';
 $('recipient-name').textContent=draft.studio.name+(draft.studio.demo?' · 示範工作室':'');recipient.textContent=draft.studio.email;
 handoffDialog.showModal();document.body.classList.add('dialog-open');(hasOriginals?download:mail).focus({preventScroll:true});
});
$('close-handoff').addEventListener('click',()=>handoffDialog.close());
handoffDialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');$('open-handoff').focus({preventScroll:true});});
handoffDialog.addEventListener('click',event=>{if(event.target===handoffDialog){const r=handoffDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)handoffDialog.close();}});
$('handoff-form').addEventListener('submit',event=>{
 event.preventDefault();
 const link=$('mail-draft-link');
 link.href='mailto:'+encodeURIComponent(draft.studio.email).replace('%40','@')+'?subject='+encodeURIComponent(inquirySubject())+'&body='+encodeURIComponent(inquiryText().replace(/\r?\n/g,'\r\n'));
 link.click();
 handoffStatus('完整郵件草稿已準備，並已要求瀏覽器開啟郵件程式。請在郵件程式確認後送出。');
});
$('download-email').addEventListener('click',()=>{
 downloadFile(emailDraft(),'message/rfc822',archiveFilename('eml'));
 handoffStatus('已下載完整郵件草稿，內含詢問文字、原生 JSON 附件'+(draft.clientReferences.length?'與 '+draft.clientReferences.length+' 張原圖':'')+'。');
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

const studioDialog=$('studio-settings-dialog');
$('open-studio-settings').addEventListener('click',()=>{
 $('studio-name').value=draft.studio.name;$('studio-email').value=draft.studio.email;$('studio-demo').checked=!!draft.studio.demo;
 $('studio-settings-status').textContent='';studioDialog.showModal();document.body.classList.add('dialog-open');$('studio-name').focus();
});
$('close-studio-settings').addEventListener('click',()=>studioDialog.close());
studioDialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');$('open-studio-settings').focus({preventScroll:true});});
$('studio-settings-form').addEventListener('submit',event=>{
 event.preventDefault();const values=new FormData(event.target);
 const name=String(values.get('name')).trim(),email=String(values.get('email')).trim();
 if(!name||!email){$('studio-settings-status').textContent='請填妥工作室名稱與收件信箱。';return;}
 const edited=draft.studio.name!==name||draft.studio.email!==email||draft.studio.demo!==values.has('demo');
 draft.studio={...draft.studio,name,email,demo:values.has('demo')};
 if(!save({manual:true,edited})){$('studio-settings-status').textContent='設定尚未儲存，請再試一次。';return;}
 renderSummary();studioDialog.close();toast('工作室設定已儲存');
});

document.querySelector('.text-preview').addEventListener('toggle',()=>{$('inquiry-text').value=inquiryText();});
$('download-text').addEventListener('click',()=>downloadFile(inquiryText(),'text/plain;charset=utf-8',archiveFilename('txt')));
$('download-sheet').addEventListener('click',()=>downloadFile(inquirySheet(),'text/html;charset=utf-8',archiveFilename('html')));

/* The photographer's local workspace is separate from the visitor's single inquiry. */
const STUDIO_KEY='manri.studio.v1';
const studioStatuses={new:'待回覆',contacted:'已聯繫',booked:'已排拍',closed:'已結案'};
const cloneStudio=value=>JSON.parse(JSON.stringify(value));
const escStudio=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let studio={schema:'manri-studio/v1',inquiries:[],drafts:{},selectedId:null},studioFilter='active',studioSearch='',studioError=false,studioImport=null;
try{const stored=localStorage.getItem(STUDIO_KEY);if(stored)studio=readStudio(JSON.parse(stored));}catch(error){studioError=true;}
if(studio.inquiries.some(item=>item.id===studio.selectedId&&['booked','closed'].includes(item.status)))studioFilter='all';
$('studio-filter').value=studioFilter;
function readStudio(value){
 if(value?.schema!=='manri-studio/v1'||!Array.isArray(value.inquiries)||!value.drafts||typeof value.drafts!=='object')throw new Error('請選擇慢日詢問或詢問追蹤 JSON。');
 for(const item of value.inquiries){if(typeof item.id!=='string'||!studioStatuses[item.status]||typeof item.nextDate!=='string'||typeof item.notes!=='string'||!Array.isArray(item.history))throw new Error('追蹤紀錄格式不完整。');cleanRecord(item.inquiry);}
 return cloneStudio(value);
}
function studioMessage(text,error=false){
 const el=$('studio-feedback');if(el.textContent!==text)el.textContent=text;el.hidden=!error&&(!text||text==='追蹤已儲存。'||text==='修改已保留，尚未儲存追蹤。');el.classList.toggle('error',error);el.setAttribute('role',error?'alert':'status');
 const save=$('save-followup');if(save){save.disabled=!studio.drafts[studio.selectedId]&&!studioError;save.textContent=save.disabled?'已儲存':'儲存追蹤';save.setAttribute('aria-label','儲存追蹤');}
}
function writeStudio(next){
 try{localStorage.setItem(STUDIO_KEY,JSON.stringify(next));studio=next;studioError=false;return true;}
 catch(error){studioError=true;studioMessage('尚未存入這台裝置。保留畫面後再儲存，或從移轉匯出全部追蹤。',true);return false;}
}
function studioEntry(){return studio.inquiries.find(item=>item.id===studio.selectedId);}
function studioValues(item){return studio.drafts[item.id]||{status:item.status,nextDate:item.nextDate,notes:item.notes};}
function studioMatches(){
 const q=studioSearch.trim().toLocaleLowerCase();
 return studio.inquiries.filter(item=>(studioFilter==='all'||(studioFilter==='active'?!['booked','closed'].includes(item.status):item.status===studioFilter))&&(!q||[item.inquiry.name,item.inquiry.contact,item.inquiry.purpose,item.inquiry.notes].join(' ').toLocaleLowerCase().includes(q)));
}
function studioDate(value){if(!value)return '未排追蹤';const p=value.split('-');return Number(p[1])+'/'+Number(p[2])+' 追蹤';}
function studioPreview(item){
 const media=item.inquiry.clientReferences[0],reference=photos.find(photo=>photo.id===item.inquiry.references[0]);
 return media?'<img src="'+escStudio(media.dataUrl)+'" alt="">':reference?'<img src="'+escStudio(photoSource(reference))+'" alt="">':'<span class="studio-monogram" aria-hidden="true">'+escStudio((item.inquiry.name||'詢').slice(0,1))+'</span>';
}
function renderStudioList(){
 const matches=studioMatches();
 $('studio-list').innerHTML=matches.length?matches.map(item=>'<button type="button" class="studio-row" data-studio-entry="'+escStudio(item.id)+'" aria-current="'+(item.id===studio.selectedId)+'">'+studioPreview(item)+'<span class="studio-row-copy"><strong>'+escStudio(item.inquiry.name||'未填姓名')+'</strong><span>'+escStudio(services[item.inquiry.service]?.name||'拍攝討論')+' · '+escStudio(item.inquiry.date||item.inquiry.month||'日期待討論')+'</span><small class="studio-pending"'+(studio.drafts[item.id]?'':' hidden')+'>未儲存修改</small></span><span class="studio-row-state"><span>'+studioStatuses[item.status]+'</span><time datetime="'+escStudio(item.nextDate)+'">'+studioDate(item.nextDate)+'</time></span></button>').join(''):'<div class="studio-list-empty"><p>'+(studio.inquiries.length?'沒有符合的詢問。':'尚無拍攝詢問。')+'</p>'+'</div>';
 $('studio-count').textContent=studio.inquiries.length+' 筆';
}
function renderStudioDetail(){
 const item=studioEntry(),el=$('studio-detail');
 const feedback=$('studio-feedback'); $('studio-view').append(feedback);
 if(!item){
  el.innerHTML=studio.inquiries.length?'<header class="studio-detail-heading"><button type="button" class="text-button studio-back" data-studio-action="back" aria-label="回詢問清單">←</button><h2>沒有符合的詢問</h2></header>':'<div class="studio-start"><div class="studio-start-photos"><figure><img src="assets/family-kitchen.jpg" alt="家庭在廚房一起準備早餐"><figcaption>家庭日常 · 作品參考</figcaption></figure><figure><img src="assets/brand-hands.jpg" alt="創作者在工作桌前塑造陶土"><figcaption>個人品牌 · 作品參考</figcaption></figure></div><div class="studio-start-copy"><h2>拍攝檔案</h2><p>尚無拍攝詢問</p></div></div>';
  return;
 }
 const v=studioValues(item),d=item.inquiry,field=(label,value)=>value?'<div><dt>'+label+'</dt><dd>'+escStudio(value)+'</dd></div>':'';
 const media=d.clientReferences.map(file=>'<button type="button" data-studio-media="'+escStudio(file.id)+'" aria-label="查看原始參考圖：'+escStudio(file.name)+'"><img src="'+escStudio(file.dataUrl)+'" alt=""><span>'+escStudio(file.name)+'</span></button>').join('')+d.references.map(id=>{const p=photos.find(photo=>photo.id===id);return p?'<button type="button" data-studio-reference="'+escStudio(id)+'" aria-label="查看參考作品：'+escStudio(p.title)+'"><img src="'+escStudio(photoSource(p))+'" alt=""><span>'+escStudio(p.title)+'</span></button>':'';}).join('');
 el.innerHTML='<header class="studio-detail-heading"><button type="button" class="text-button studio-back" data-studio-action="back" aria-label="回詢問清單">←</button><div><h2>'+escStudio(d.name||'未填姓名')+'</h2><p>'+escStudio(d.contact)+'</p></div></header>'+
 '<div class="studio-session">'+(media?'<div class="studio-references studio-contact-sheet">'+media+'</div>':'')+'<section class="studio-inquiry" aria-label="拍攝需求"><p class="studio-purpose">'+escStudio(d.purpose)+'</p><dl class="studio-inquiry-facts">'+field('方案',services[d.service]?.name||'先一起討論')+field('人數',d.people)+field('時間',[d.date||d.month,timingNames[d.timing]].filter(Boolean).join(' · '))+field('地點',locationNames[d.location])+'</dl><p class="studio-prose">'+escStudio(d.notes)+'</p></section></div>'+
 '<form id="studio-followup"><header class="studio-followup-heading"><h3>拍攝安排</h3><div class="studio-save-row"><button id="save-followup" type="submit" form="studio-followup" class="button primary" aria-label="儲存追蹤"'+(!studio.drafts[item.id]&&!studioError?' disabled':'')+'>'+(!studio.drafts[item.id]&&!studioError?'已儲存':'儲存追蹤')+'</button></div></header><div class="studio-followup-fields"><label>進度<select name="status" id="followup-status">'+Object.entries(studioStatuses).map(([key,name])=>'<option value="'+key+'"'+(key===v.status?' selected':'')+'>'+name+'</option>').join('')+'</select></label><label>下次追蹤<input name="nextDate" id="followup-date" type="date" value="'+escStudio(v.nextDate)+'"></label></div><label class="studio-owner-notes">拍攝安排與追蹤<textarea name="notes" id="followup-notes" rows="3"></textarea></label></form>'+
 '<details class="studio-history"><summary>追蹤歷程 <span>'+item.history.length+'</span></summary><ol>'+[...item.history].reverse().map(h=>'<li><time>'+escStudio(new Date(h.at).toLocaleString('zh-TW',{hour12:false}))+'</time><strong>'+studioStatuses[h.to.status]+' · '+studioDate(h.to.nextDate)+'</strong><p>'+escStudio(h.to.notes)+'</p></li>').join('')+'</ol></details>';
 $('followup-notes').value=v.notes;
 $('studio-followup').querySelector('.studio-save-row').prepend(feedback);
}
function currentDraftCollected(){
 return studio.inquiries.some(({inquiry})=>fields.every(key=>inquiry[key]===draft[key])&&
  inquiry.references.length===draft.references.length&&inquiry.references.every((id,index)=>id===draft.references[index])&&
  inquiry.clientReferences.length===draft.clientReferences.length&&inquiry.clientReferences.every((file,index)=>file.id===draft.clientReferences[index].id));
}
function updateStudioInquiryAction(){
 $('studio-open-inquiry').textContent=hasContent()&&!currentDraftCollected()?'繼續草稿':'新詢問';
}
function openStudioInquiry(){
 if(!hasContent()||currentDraftCollected()){
  const previous=draft;
  draft={...blank(),studio:{...previous.studio}};
  if(!save({edited:false})){draft=previous;setSaveStatus();return;}
  renderGallery();populateForm();renderSummary();
 }
 location.hash='inquiry?from=studio';
}
function renderStudio(){
 $('studio-view').classList.toggle('is-empty',!studio.inquiries.length);
 const matches=studioMatches();if(!matches.some(item=>item.id===studio.selectedId))studio.selectedId=matches[0]?.id||null;
 updateStudioInquiryAction();renderStudioList();renderStudioDetail();
 studioMessage(studioError?'尚未存入這台裝置，請保留畫面後再儲存。':studio.drafts[studio.selectedId]?'修改已保留，尚未儲存追蹤。':'',studioError);
}
function addStudioInquiry(inquiry){
 const next=cloneStudio(studio),id=crypto.randomUUID();next.inquiries.push({id,inquiry:cloneStudio(inquiry),status:'new',nextDate:'',notes:'',createdAt:new Date().toISOString(),updatedAt:null,history:[]});next.selectedId=id;
 if(!writeStudio(next))return false;studioFilter='active';$('studio-filter').value='active';studioSearch='';$('studio-search').value='';renderStudio();$('studio-view').classList.add('studio-detail-open');studioMessage('已加入追蹤。');return true;
}
function saveStudioDraft(){
 const item=studioEntry();if(!item)return;const form=$('studio-followup'),v={status:form.elements.status.value,nextDate:form.elements.nextDate.value,notes:form.elements.notes.value},next=cloneStudio(studio);
 if(['status','nextDate','notes'].every(k=>v[k]===item[k]))delete next.drafts[item.id];else next.drafts[item.id]=v;
 studio=next;const saved=writeStudio(next);if(saved)studioMessage(next.drafts[item.id]?'修改已保留，尚未儲存追蹤。':'');
 const marker=document.querySelector('[data-studio-entry="'+item.id+'"] .studio-pending');if(marker)marker.hidden=!next.drafts[item.id];
}
function saveStudioFollowup(event){
 event.preventDefault();if(event.isComposing||composing)return;const item=studioEntry();if(!item)return;
 const next=cloneStudio(studio),target=next.inquiries.find(record=>record.id===item.id),v=studioValues(item);
 if(['status','nextDate','notes'].some(k=>v[k]!==target[k])){target.history.push({at:new Date().toISOString(),from:{status:target.status,nextDate:target.nextDate,notes:target.notes},to:cloneStudio(v)});Object.assign(target,v);target.updatedAt=new Date().toISOString();}
 delete next.drafts[item.id];
 if(!writeStudio(next))return;
 if(!studioMatches().some(record=>record.id===studio.selectedId)){studioFilter='all';$('studio-filter').value='all';}
 renderStudioList();studioMessage('追蹤已儲存。');renderStudioDetail();
 $('followup-notes')?.focus({preventScroll:true});
}
function openStudioMedia(id,reference=false){
 const d=studioEntry()?.inquiry;if(!d)return;
 const file=reference?photos.find(p=>p.id===id):d.clientReferences.find(p=>p.id===id);if(!file)return;
 $('studio-media-title').textContent=reference?file.title:file.name;
 $('studio-media-image').src=reference?photoSource(file):file.dataUrl;$('studio-media-image').alt=reference?file.alt:file.name;
 const link=$('studio-media-download');link.hidden=reference;if(!reference){link.href=file.dataUrl;link.download=file.name;}
 const source=$('studio-media-source');source.hidden=!reference;if(reference){source.href=file.source;source.textContent=file.creator+' · 素材來源 ↗';}
 $('studio-media-meta').textContent=reference?file.description:file.width+' × '+file.height+' · '+file.type+' · '+file.size.toLocaleString()+' bytes';
 $('studio-media-stage').classList.remove('actual');$('studio-media-size').textContent='原始尺寸';$('studio-media-size').setAttribute('aria-pressed','false');$('studio-media-dialog').showModal();
}
$('studio-view').addEventListener('click',event=>{
 const row=event.target.closest('[data-studio-entry]');if(row){studio.selectedId=row.dataset.studioEntry;writeStudio(studio);renderStudio();$('studio-view').classList.add('studio-detail-open');$('followup-status')?.focus({preventScroll:true});window.scrollTo(0,0);return;}
 const image=event.target.closest('[data-studio-media],[data-studio-reference]');if(image){openStudioMedia(image.dataset.studioMedia||image.dataset.studioReference,!!image.dataset.studioReference);return;}
 const action=event.target.closest('[data-studio-action]')?.dataset.studioAction;
 if(action==='back'){$('studio-view').classList.remove('studio-detail-open');document.querySelector('[data-studio-entry="'+studio.selectedId+'"]')?.focus({preventScroll:true});}
 if(action==='import')$('studio-import-file').click();
});
$('studio-open-inquiry').addEventListener('click',openStudioInquiry);
$('studio-add-current').addEventListener('click',()=>{$('studio-transfer').open=false;if(!hasContent()){studioMessage('先整理一份拍攝詢問，或匯入客戶寄來的詢問。');return;}addStudioInquiry(draft);});
$('studio-filter').addEventListener('change',event=>{studioFilter=event.target.value;renderStudio();});
$('studio-search').addEventListener('input',event=>{studioSearch=event.target.value;renderStudio();});
$('studio-detail').addEventListener('input',event=>{if(event.target.closest('#studio-followup'))saveStudioDraft();});
$('studio-detail').addEventListener('submit',saveStudioFollowup);
$('studio-export').addEventListener('click',()=>{downloadFile(JSON.stringify(studio,null,2),'application/json;charset=utf-8','慢日-詢問追蹤.json');$('studio-transfer').open=false;studioMessage('全部追蹤、原始詢問、圖片與未完成修改已匯出。');});
$('studio-import').addEventListener('click',()=>$('studio-import-file').click());
function readStudioImport(text){
 const source=text.replace(/\r\n/g,'\n');
 if(source.trimStart().startsWith('{'))return JSON.parse(source);
 const split=source.indexOf('\n\n'),header=source.slice(0,split);
 const boundary=header.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
 if(split<0||!boundary)throw new Error('請選擇慢日產生的詢問 EML 或 JSON。');
 const part=source.split('--'+(boundary[1]||boundary[2])).find(value=>{
  const end=value.indexOf('\n\n'),head=value.slice(0,end);
  return end>=0&&/Content-Type:\s*application\/json/i.test(head)&&/filename="manri-inquiry\.json"/i.test(head);
 });
 if(!part)throw new Error('這份郵件未包含慢日原生詢問，請使用客戶下載的完整詢問檔。');
 const end=part.indexOf('\n\n'),head=part.slice(0,end),body=part.slice(end+2).trim();
 if(!/Content-Transfer-Encoding:\s*base64/i.test(head))throw new Error('詢問附件的格式不同，請使用慢日產生的完整 EML。');
 const bytes=Uint8Array.from(atob(body.replace(/\s/g,'')),character=>character.charCodeAt(0));
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
}
$('studio-import-file').addEventListener('change',async event=>{
 const file=event.target.files[0];if(!file)return;$('studio-transfer').open=false;
 try{
  const value=readStudioImport(await file.text());studioImport=value.schema==='manri-studio/v1'?{workspace:readStudio(value)}:{inquiry:cleanRecord(value)};
  $('studio-import-description').textContent=studioImport.workspace?'匯入 '+studioImport.workspace.inquiries.length+' 筆追蹤，包含完整詢問、原圖、歷程與未完成修改。這會取代目前的追蹤資料。':'將「'+(studioImport.inquiry.name||'未填姓名')+'」加入追蹤。現有詢問與客戶草稿保持原樣。';
  $('studio-import-error').textContent='';$('studio-confirm-import').hidden=false;
 }catch(error){studioImport=null;$('studio-import-description').textContent='檔案未能匯入。';$('studio-import-error').textContent=error.message;$('studio-confirm-import').hidden=true;}
 $('studio-import-dialog').showModal();event.target.value='';
});
$('studio-confirm-import').addEventListener('click',()=>{
 if(!studioImport)return;
 const saved=studioImport.workspace?writeStudio(studioImport.workspace):addStudioInquiry(studioImport.inquiry);
 if(!saved){$('studio-import-error').textContent='尚未存入這台裝置。請保留原始檔案，釋出儲存空間後再試。';return;}
 studioImport=null;studioFilter='all';$('studio-filter').value='all';studioSearch='';$('studio-search').value='';renderStudio();$('studio-view').classList.toggle('studio-detail-open',!!studioEntry());$('studio-import-dialog').close();studioMessage('詢問追蹤已匯入。');
});
$('studio-cancel-import').addEventListener('click',()=>$('studio-import-dialog').close());
$('studio-media-close').addEventListener('click',()=>$('studio-media-dialog').close());
$('studio-media-size').addEventListener('click',()=>{const actual=$('studio-media-stage').classList.toggle('actual');$('studio-media-size').textContent=actual?'符合視窗':'原始尺寸';$('studio-media-size').setAttribute('aria-pressed',String(actual));});

function route(){
 const fromStudio=location.hash==='#inquiry?from=studio',isInquiry=location.hash==='#inquiry'||fromStudio,isStudio=location.hash==='#studio';document.body.classList.toggle('is-inquiry',isInquiry);document.body.classList.toggle('is-studio',isStudio);$('home-view').hidden=isInquiry||isStudio;$('inquiry-view').hidden=!isInquiry;$('studio-view').hidden=!isStudio;
 $('toast').hidden=true;
 const back=document.querySelector('.inquiry-back'),saveButton=$('save-draft'),sendButton=$('open-handoff');
 back.href=fromStudio?'#studio':'#work';back.setAttribute('aria-label',fromStudio?'回詢問追蹤':'回作品選輯');
 saveButton.classList.toggle('primary',fromStudio);saveButton.classList.toggle('secondary',!fromStudio);
 sendButton.classList.toggle('primary',!fromStudio);sendButton.classList.toggle('secondary',fromStudio);
 document.title=isStudio?'詢問追蹤 — 慢日 MANRI':isInquiry?'拍攝詢問 — 慢日 MANRI':'慢日 MANRI — 台南人像、家庭與個人品牌攝影';
 if(isStudio){renderStudio();$('studio-view').classList.toggle('studio-detail-open',!!studioEntry());window.scrollTo(0,0);(studioEntry()?$('followup-status'):$('studio-title')).focus({preventScroll:true});}
 else if(isInquiry){populateForm();renderSummary();window.scrollTo(0,0);$('inquiry-title').focus({preventScroll:true});}
 else if(location.hash&&location.hash!=='#home'){const target=document.getElementById(location.hash.slice(1));if(target)requestAnimationFrame(()=>target.scrollIntoView());}
 else if(location.hash==='#home')window.scrollTo(0,0);
}
const siteMenu=document.querySelector('.site-menu');
siteMenu.addEventListener('click',event=>{if(event.target.closest('a'))siteMenu.open=false;});
siteMenu.addEventListener('keydown',event=>{if(event.key==='Escape'){siteMenu.open=false;siteMenu.querySelector('summary').focus();}});
window.addEventListener('hashchange',()=>{siteMenu.open=false;route();});
renderGallery();populateForm();renderSummary();route();
})();