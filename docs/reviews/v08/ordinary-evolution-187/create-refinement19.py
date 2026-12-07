from pathlib import Path
import json,subprocess,datetime,difflib
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/ordinary-evolution-187'
E=R/'evidence/v08/ordinary-evolution-187'
B=R/'docs/studies/plain-brief-photography/refinement-18'
A=R/'docs/studies/plain-brief-photography/refinement-19'
def once(text,old,new):
    assert text.count(old)==1,(old[:100],text.count(old))
    return text.replace(old,new,1)
app=(B/'app.js').read_text()
app=once(app,"const KEY = 'manri.inquiry.v1';","const KEY = 'manri.inquiry.v2';")
app=once(app,"schema:'manri-inquiry/v1'","schema:'manri-inquiry/v2'")
app=once(app,"references:[],updatedAt:null","references:[],clientReferences:[],updatedAt:null")
app=once(app,"composing=false,previousImport=null;","composing=false,previousImport=null,uploading=false;")
app=once(app,"record.schema!=='manri-inquiry/v1'","!['manri-inquiry/v1','manri-inquiry/v2'].includes(record.schema)")
needle="  d.updatedAt=typeof record.updatedAt==='string'?record.updatedAt:null;"
app=once(app,needle,"  d.clientReferences=(Array.isArray(record.clientReferences)?record.clientReferences:[]).map(file=>({...file}));\n"+needle)
app=once(app,"const stored=localStorage.getItem(KEY);","const stored=localStorage.getItem(KEY)||localStorage.getItem('manri.inquiry.v1');")
app=once(app,"||draft.references.length>0;","||draft.references.length>0||draft.clientReferences.length>0;")
app=once(app,"function viewerPhotos(){return photoOpener?.closest('.hero')?photos:filteredPhotos();}","function clientPhoto(id){return draft.clientReferences.find(file=>file.id===id);}\nfunction viewerPhotos(){return clientPhoto(activePhoto)?draft.clientReferences:(photoOpener?.closest('.hero')?photos:filteredPhotos());}")
app=once(app,"function renderPhoto(){\n const p=",r"""function renderPhoto(){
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
 const p=""")
app=once(app,"$('save-photo').addEventListener('click',()=>togglePhoto(activePhoto));","$('save-photo').addEventListener('click',()=>clientPhoto(activePhoto)?removeClientPhoto(activePhoto):togglePhoto(activePhoto));")
app=once(app,"$('use-photo').addEventListener('click',()=>{\n const p=","$('use-photo').addEventListener('click',()=>{\n const file=clientPhoto(activePhoto);if(file){downloadOriginal(file);return;}\n const p=")
app=once(app,"else{const replacement=document.querySelector('#gallery [data-open-photo=", "else if(photoOpener?.dataset.clientReference){$('add-reference-images').focus();}else{const replacement=document.querySelector('#gallery [data-open-photo=")
start=app.index("function renderSelected(){")
end=app.index("function serviceQuote(",start)
app=app[:start]+r"""function renderSelected(){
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
 return draft.clientReferences.map((file,i)=>(i+1)+'. '+file.name+'\n   ID: '+file.id+'\n   '+(file.type||'未標示格式')+' · '+file.size+' bytes · '+file.width+' × '+file.height+' px\n   原檔日期：'+new Date(file.lastModified).toISOString()+'（'+file.lastModified+' ms）').join('\n');
}
""" +app[end:]
app=once(app,"'拍攝方向（依收藏順序）：\\n'+selected,'想法與需求：\\n'","'拍攝方向（依收藏順序）：\\n'+selected,...(draft.clientReferences.length?['自備參考照片（依加入順序）：\\n'+clientReferenceText()]:[]),'想法與需求：\\n'")
app=once(app,"summaryLine('收藏方向',draft.references.length+' 張')","summaryLine('參考照片',draft.references.length+' 個方向'+(draft.clientReferences.length?' · '+draft.clientReferences.length+' 張原圖':''))")
app=once(app,"previousImport={...draft,references:[...draft.references]};","previousImport={...draft,references:[...draft.references],clientReferences:[...draft.clientReferences]};")
# Keep the existing complete JSON MIME attachment and add actual original files after it.
app=once(app,"function emailDraft(){\n const boundary='manri-inquiry-draft';","function emailDraft(){\n const boundary='manri-inquiry-draft';\n const originals=draft.clientReferences.flatMap(file=>['--'+boundary,'Content-Type: '+(file.type||'application/octet-stream'),'Content-Disposition: attachment; filename*=UTF-8\\'\\''+encodeURIComponent(file.name).replace(/'/g,'%27'),'Content-ID: <'+file.id+'@manri>','Content-Transfer-Encoding: base64','',file.dataUrl.slice(file.dataUrl.indexOf(',')+1).match(/.{1,76}/g).join('\\r\\n')]);")
app=once(app,"base64Lines(JSON.stringify(draft,null,2)),'--'+boundary+'--'","base64Lines(JSON.stringify(draft,null,2)),...originals,'--'+boundary+'--'")
app=once(app,"save({edited:false});handoffStatus('');$('share-inquiry')","save({edited:false});handoffStatus('');$('email-inquiry').firstChild.textContent=draft.clientReferences.length?'開啟文字郵件 ':'開啟郵件程式 ';document.querySelector('.handoff-hint').textContent=draft.clientReferences.length?'郵件檔含完整詢問與 '+draft.clientReferences.length+' 張原圖。':'在郵件程式確認詢問內容後送出。';$('share-inquiry')")
app=once(app,"handoffStatus('已下載完整郵件草稿，內含詢問文字與原生 JSON 附件。可用郵件程式開啟後送出。');","handoffStatus('已下載完整郵件草稿，內含詢問文字、原生 JSON 附件'+(draft.clientReferences.length?'與 '+draft.clientReferences.length+' 張原圖':'')+'。');")
html=(B/'index.html').read_text()
html=once(html,'<div id="selected-refs" class="selected-refs"></div>','<div id="selected-refs" class="selected-refs"></div><input type="file" id="reference-images" accept="image/*" multiple hidden>')
old='<figure class="hero-photo"><button class="image-opener" type="button" data-open-photo="brand-studio" aria-label="查看拍攝方向：你正在做的事"><img src="../assets/brand-studio.jpg" width="1400" height="933" alt="陶藝創作者坐在擺滿陶器的工作室中" fetchpriority="high"><span class="photo-open" aria-hidden="true">↗</span></button><figcaption>你正在做的事 · 個人品牌</figcaption></figure>'
new='<figure class="hero-photo"><button class="image-opener" type="button" data-open-photo="tainan-alley" aria-label="查看拍攝方向：巷口的日常"><img src="../assets/tainan-alley.jpg" width="960" height="1280" alt="台南老巷裡，長輩坐在門口，媽媽抱著孩子沿巷子走來" fetchpriority="high"><span class="photo-open" aria-hidden="true">↗</span></button><figcaption>巷口的日常 · 家庭</figcaption></figure>'
html=once(html,old,new)
html=once(html,'alt="早晨的台南神農街，老屋、盆栽與手繪燈籠沿著街道排列"><div>','alt="早晨的台南神農街，老屋、盆栽與手繪燈籠沿著街道排列"><img class="hero-person" src="../assets/brand-studio.jpg" width="1400" height="933" alt="陶藝創作者坐在擺滿陶器的工作室中"><div>')
html=html.replace('app.js?v=156','app.js?v=187').replace('evolution.css?v=156','evolution.css?v=187')
css=(B/'evolution.css').read_text()+r"""
/* Refinement 19: the local family scene leads; the maker portrait remains beside the street. */
.hero .hero-photo img{object-position:50% 78%}
.hero-aside{gap:14px}
.hero-aside>img{width:112px;flex:0 1 112px;min-width:0}
.hero-aside>.hero-person{width:80px;flex:0 0 80px;aspect-ratio:4/5;object-fit:cover;object-position:20% 50%}
.hero-aside>div{min-width:0}
.hero-aside .script{white-space:normal}

/* Labels stay whole; values use the next line when enlarged text needs it. */
.summary-line{flex-wrap:wrap;gap:.3em 1em;align-items:baseline}
.summary-line>span{flex:0 0 auto;white-space:nowrap}
.summary-line>strong{flex:1 1 10em;min-width:0;text-wrap:pretty}

/* Native originals share the existing reference-photo heading and viewer. */
.refs-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0}
.refs-heading .text-button{font:inherit;padding:6px 8px;min-height:44px;white-space:nowrap}
.selected-refs{gap:12px}
.selected-refs .ref-item{padding:10px 10px 0 0}
.selected-refs .ref-open{position:static;padding:0;border:0;background:none;width:74px;height:88px;min-width:44px;min-height:44px;display:block}
.selected-refs .ref-open img{width:74px;height:88px;object-fit:cover}
.selected-refs .ref-remove{position:absolute;top:0;right:0;min-width:44px;min-height:44px}
#photo-title{overflow-wrap:anywhere}
"""
sw=(B/'sw.js').read_text().replace('manri-refinement-18-v1','manri-refinement-19-v1').replace('app.js?v=156','app.js?v=187').replace('evolution.css?v=156','evolution.css?v=187')
changes={'app.js':app,'index.html':html,'evolution.css':css,'sw.js':sw}
for name,text in changes.items():
    assert (A/name).read_bytes()==(B/name).read_bytes(),name
    (A/name).write_text(text)
for name in ['owner-config.js','credits.html','offline.js']:assert (A/name).read_bytes()==(B/name).read_bytes()
assert app[app.index('const photos = ['):app.index('const photoSource=')]==(B/'app.js').read_text().split('const photos = [',1)[1].split('const photoSource=',1)[0].join(['const photos = [',''])
checks=[]
for name in ['app.js','sw.js','offline.js','owner-config.js']:
    p=subprocess.run(['node','--check',str(A/name)],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    checks.append({'file':name,'exitCode':p.returncode,'output':p.stdout})
(E/'initial-source-syntax.json').write_text(json.dumps(checks,indent=2)+'\n')
assert all(c['exitCode']==0 for c in checks),checks
patch=[]
for name in changes:patch.extend(difflib.unified_diff((B/name).read_text().splitlines(True),(A/name).read_text().splitlines(True),fromfile='a/docs/studies/plain-brief-photography/refinement-18/'+name,tofile='b/docs/studies/plain-brief-photography/refinement-19/'+name))
(D/'initial-source.patch').write_text(''.join(patch))
result={'changed':list(changes),'syntaxPass':True,'originalPhotosArrayUnchanged':True,'otherSourceFilesUnchanged':True,'nativeSchema':'manri-inquiry/v2','legacyV1Import':True}
