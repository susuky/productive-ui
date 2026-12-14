'use strict';
const el = id => document.getElementById(id);
const objects = ['lantern','card','bell'];
const floors = [1,2,2];
let pack, stop=0, expanded=false;
function display() {
  const values = {guest:el('guest').value, index:stop+1, total:objects.length, floor:floors[stop]};
  const write = (id,key)=>el(id).textContent=pack.strings[key].replace(/\{(\w+)\}/g,(_,k)=>values[k]);
  el('title').closest('main').lang=pack.locale;
  write('title','guide.title'); write('hello','guide.hello'); write('intro','guide.intro');
  write('progress','tour.progress'); write('where','tour.where');
  write('object',objects[stop]+'.title'); write('caption',objects[stop]+'.caption');
  write('more',expanded?'object.less':'object.more'); write('story',objects[stop]+'.story');
  el('story').hidden=!expanded;
  el('back').disabled=stop===0;
  el('next').disabled=stop===objects.length-1;
  write('back','tour.back'); write('next',el('next').disabled?'tour.done':'tour.next'); write('hint','visit.hint');
}
el('guest').oninput=display;
el('back').onclick=()=>{stop--;expanded=false;display()};
el('next').onclick=()=>{stop++;expanded=false;display()};
el('more').onclick=()=>{expanded=!expanded;display()};
el('load').onclick=()=>el('file').click();
el('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  pack=JSON.parse(await file.text());
  e.target.value='';
  stop=0; expanded=false; display();
};
fetch('en.json').then(r=>r.json()).then(data=>{pack=data;display()});
