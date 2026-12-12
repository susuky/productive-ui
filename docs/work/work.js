(() => {
'use strict';
const form=document.querySelector('.work-controls'), input=document.querySelector('#project-search');
const selects={type:document.querySelector('#project-type'),job:document.querySelector('#project-job'),format:document.querySelector('#project-format')};
const cards=[...document.querySelectorAll('.work-card')], state={type:'all',job:'all',format:'all'};
function render(){
 const terms=input.value.trim().toLocaleLowerCase().split(/\s+/);let count=0;
 for(const card of cards){
  const text=(card.dataset.search+' '+card.textContent).toLocaleLowerCase();
  const match=(state.type==='all'||card.dataset.access===state.type||card.dataset.category===state.type)&&(state.job==='all'||card.dataset.job===state.job)&&(state.format==='all'||card.dataset.format===state.format)&&terms.every(t=>text.includes(t));
  card.hidden=!match;if(!match)card.querySelector('details')?.removeAttribute('open');if(match)count++;
 }
 document.querySelector('#work-count').textContent=count+(count===1?' project':' projects');
 document.querySelector('#work-empty').hidden=count!==0;
}
function writeURL(method){
 const url=new URL(location.href);
 for(const k of Object.keys(selects))state[k]==='all'?url.searchParams.delete(k):url.searchParams.set(k,state[k]);
 input.value.trim()?url.searchParams.set('q',input.value.trim()):url.searchParams.delete('q');
 history[method+'State']({},'',url);
}
function restore(initial=false){
 const params=new URLSearchParams(location.search);
 for(const [k,s] of Object.entries(selects)){const v=initial&&s.value!=='all'?s.value:params.get(k);state[k]=[...s.options].some(o=>o.value===v)?v:'all';s.value=state[k]}
 if(!initial||!input.value)input.value=params.get('q')||'';render();
}
for(const [k,s] of Object.entries(selects))s.addEventListener('change',()=>{state[k]=s.value;render();writeURL('push')});
input.addEventListener('input',()=>{render();writeURL('replace')});
form.addEventListener('submit',e=>e.preventDefault());
document.querySelector('#reset-projects').addEventListener('click',()=>{for(const k of Object.keys(selects)){state[k]='all';selects[k].value='all'}input.value='';render();writeURL('push');input.focus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=document.querySelector('.work-files[open]');if(d){d.open=false;d.querySelector('summary').focus()}}});
document.addEventListener('toggle',e=>{
 if(!e.target.matches?.('.work-files[open]'))return;
 const current=e.target;current.classList.remove('above');
 for(const d of document.querySelectorAll('.work-files[open]'))if(d!==current)d.open=false;
 const menu=current.querySelector('.work-files-menu');menu.style.maxHeight='';
 const box=menu.getBoundingClientRect(),anchor=current.getBoundingClientRect();
 const caption=current.closest('.work-card').querySelector('.work-caption').getBoundingClientRect();
 if(box.bottom>innerHeight-8){
  if(caption.top>box.height+16){
   current.style.setProperty('--menu-bottom',(anchor.bottom-caption.top+8)+'px');current.classList.add('above');
  }else menu.style.maxHeight=Math.max(44,innerHeight-box.top-8)+'px';
 }
},true);
addEventListener('popstate',()=>restore());restore(true);writeURL('replace');
})();