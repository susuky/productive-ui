'use strict';
const preview = document.querySelector('#demo-frame');
let scene = 'inbox', mode = 'after';
const scenes = ['inbox','editor','analytics'], modes = ['before','after'];
const notes = {
  inbox: 'Try: add a conversation, save a reply, then archive and undo.',
  editor: 'Try: edit a document, switch layouts, save, then reopen it.',
  analytics: 'Try: change the range, compare the table, and export CSV.'
};
function send(extra={}) {
  preview.contentWindow?.postMessage({type:'productive-ui-demo',scene,mode,...extra},location.origin==='null'?'*':location.origin);
}
function updatePreview(transmit=true) {
  if(transmit)send();
  preview.title = 'Interactive ' + scene + ' in the ' + (mode === 'after' ? 'improved' : 'original') + ' layout';
  document.querySelector('#open-demo').href = 'demo/?scene=' + scene + '&mode=' + mode;
  document.querySelector('#scene-note').textContent = notes[scene];
  const proof = window.productiveEvidence?.[scene];
  if(proof){document.querySelector('#proof-value').textContent=proof.value;document.querySelector('#proof-label').textContent=proof.label;}
  document.querySelectorAll('[data-scene]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === scene)));
  document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
}
document.querySelectorAll('[data-scene]').forEach(b => b.addEventListener('click', () => { scene = b.dataset.scene; updatePreview(); }));
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; updatePreview(); }));

window.addEventListener('message', event=>{
  if(event.source!==preview.contentWindow||event.origin!==location.origin||event.data?.type!=='productive-ui-state')return;
  if(scenes.includes(event.data.scene)&&modes.includes(event.data.mode)){scene=event.data.scene;mode=event.data.mode;updatePreview(false);}
});
document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const text = document.getElementById(b.dataset.copy).textContent;
  try {
    await navigator.clipboard.writeText(text);
    b.textContent = 'Copied';
    document.querySelector('#copy-status').textContent = 'Copied to clipboard.';
    setTimeout(() => { b.textContent = b.dataset.copyLabel || 'Copy'; }, 1800);
  } catch {
    const selection = window.getSelection(), range = document.createRange();
    range.selectNodeContents(document.getElementById(b.dataset.copy));
    selection.removeAllRanges(); selection.addRange(range);
    b.textContent='Selected';
    document.querySelector('#copy-status').textContent = 'Text selected. Press Control or Command C to copy.';
    setTimeout(() => { b.textContent = b.dataset.copyLabel || 'Copy'; }, 1800);
  }
}));
preview.addEventListener('load',()=>updatePreview());
updatePreview(false);

const productStages = {
"atlas":{"image":"cases/products/training-atlas/v08/iteration-500/after-initial-today-1440.png","mobileImage":"cases/products/training-atlas/v08/iteration-500/after-initial-today-390.png","width":1440,"height":900,"mobileWidth":390,"mobileHeight":844,"href":"cases/training-atlas/","title":"Your next set, in focus.","type":"TRAINING ATLAS","alt":"Training Atlas — The original active workout, with Continue workout and the next Bench Press set in view.","label":"Inspect the Training Atlas case study","native":true,"sourceRelease":"atlas-layer-500","desktopView":"atlas500-initial-today-1440","phoneView":"atlas500-initial-today-390"},
"kanso":{"image":"cases/products/kanso/v08/iteration-497/after-initial-writing-1440.png","mobileImage":"cases/products/kanso/v08/iteration-497/after-initial-writing-390.png","width":1440,"height":900,"mobileWidth":390,"mobileHeight":844,"href":"cases/kanso/","title":"Stay with the writing.","type":"KANSO · WRITING","alt":"Kanso — Frozen Kanso 497 shows the complete original workshop note at 1440×900.","label":"Inspect Kanso writing and native continuation","native":true,"sourceRelease":"kanso-list-497","desktopView":"kanso497-initial-writing-1440","phoneView":"kanso497-initial-writing-390"},
"kanso-overview":{"image":"cases/products/kanso/v08/iteration-497/after-overview-1440.png","mobileImage":"cases/products/kanso/v08/iteration-497/after-overview-390.png","width":1440,"height":900,"mobileWidth":390,"mobileHeight":844,"href":"cases/kanso/","title":"Find the note you need.","type":"KANSO · COLLECTION","alt":"Kanso — The complete 38-note collection in frozen Kanso 497.","label":"Inspect the complete Kanso collection","native":true,"sourceRelease":"kanso-list-497","desktopView":"kanso497-overview-1440","phoneView":"kanso497-overview-390"},
 margin:{image:'assets/margin-v08-feature.jpg',href:'studies/margin/',title:'A little room for a good book.',type:'A BOOKSHOP FOR CURIOUS MINDS',alt:'Three original book covers arranged in Margin’s warm peach bookshop',label:'Explore Margin, the working bookshop'},
 festival:{image:'studies/festival/assets/everyday.svg',href:'studies/festival/',title:'A different way to see.',type:'AFTERIMAGE — DESIGN ON FILM',alt:'An original geometric chair poster from Afterimage’s opening film',label:'Explore Afterimage, the working film programme'},
 stillwork:{image:'assets/stillwork-v08-feature.jpg',mobileImage:'assets/stillwork-phone-detail.png',href:'demo/?scene=inbox&mode=after',title:'Stay with the work.',type:'STILLWORK — YOUR WORKSPACE',alt:'Stillwork inbox with a selected conversation and reply composer',label:'Explore the working Stillwork inbox'}
};
const productPhone = window.matchMedia('(max-width:760px)');
function showProduct(name, remember = false) {
 const product=productStages[name],stage=document.querySelector('.product-stage');
 if(!product||!stage)return;
 stage.dataset.product=name;stage.dataset.native=String(Boolean(product.native));
 const img=document.getElementById('stage-image'),phone=document.getElementById('stage-phone');
 img.src=product.image;img.alt=product.alt;
 if(product.width&&product.height){img.width=product.width;img.height=product.height;}
 else{img.removeAttribute('width');img.removeAttribute('height');}
 phone.srcset=product.mobileImage||product.image;
 if(product.mobileWidth&&product.mobileHeight){phone.width=product.mobileWidth;phone.height=product.mobileHeight;}
 else{phone.removeAttribute('width');phone.removeAttribute('height');}
 const link=document.getElementById('stage-link');link.href=product.href;link.setAttribute('aria-label',product.label);
 document.getElementById('stage-title').textContent=product.title;document.getElementById('stage-type').textContent=product.type;
 document.querySelectorAll('.product-tabs [data-product]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.product===name)));
 if(remember){
  const url=new URL(location.href);
  if(name==='atlas')url.searchParams.delete('work');else url.searchParams.set('work',name);
  history.replaceState(history.state,'',url);
 }
}
function showProductFromUrl(){
 const name=new URL(location.href).searchParams.get('work');
 showProduct(Object.hasOwn(productStages,name)?name:'atlas');
}
document.querySelectorAll('.product-tabs [data-product]').forEach(button=>button.addEventListener('click',()=>showProduct(button.dataset.product,true)));
productPhone.addEventListener('change',()=>showProduct(document.querySelector('.product-stage').dataset.product));
window.addEventListener('popstate',showProductFromUrl);
showProductFromUrl();
