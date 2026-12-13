
'use strict';
const $=s=>document.querySelector(s), modal=$('#modal');
const paths={
 undo:'M8 4 3 9l5 5M3 9h10a6 6 0 1 1 0 12h-3',
 redo:'M16 4l5 5-5 5m5-5H11a6 6 0 1 0 0 12h3',
 folder:'M2 7V5a2 2 0 0 1 2-2h5l3 4h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zM2 10h20',
 print:'M6 9V3h12v6m-12 9H3a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-3M6 14h12v7H6zM18 12h1',
 calendar:'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM8 2v5m8-5v5M3 10h18M7 14h2m3 0h2m-7 3h2',
 people:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2m20 0v-2a5 5 0 0 0-4-5m-3-11a4 4 0 0 1 0 8M8.5 3a4 4 0 1 1 0 8 4 4 0 1 1 0-8Z',
 reseed:'M21 3v6h-6m6 0A9 9 0 0 0 4 7m-1 14v-6h6m-6 0a9 9 0 0 0 17 2',
 swap:'M3 8h17l-4-4m5 12H4l4 4',
 close:'M5 5l14 14M5 19 19 5', done:'m4 13 5 5L20 6',
 down:'M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5',
 up:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5'
};
const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="${paths[n]}"/></svg>`;
const lanes=Array.from({length:meet.lanes},(_,i)=>i+1);
const storageKey='heatSheet:v1:'+new URL('.',location.href).pathname;
const isIn=r=>r.status==='entered';
const at=(r,h,l)=>r.heat===h&&r.lane===l;
const assignment=r=>r.heat?`Heat ${r.heat} · Lane ${r.lane}`:'Unassigned';
const clock=r=>r.seed_time||'NT';
const validTime=v=>typeof v==='string'&&(!v||/^\d\d:[0-5]\d\.\d\d$/.test(v));
const heatNumbers=list=>Array.from({length:Math.max(1,...list.filter(isIn).map(r=>r.heat))},(_,i)=>i+1);
function seed(entries) {
 const active=entries.filter(isIn).sort((a,b)=>{
   const left=a.seed_time||'NT', right=b.seed_time||'NT';
   return left===right?a.entry_id.localeCompare(b.entry_id):left<right?-1:1;
 });
 const count=Math.ceil(active.length/meet.lanes);
 active.forEach((r,i)=>{r.heat=count-Math.floor(i/meet.lanes);r.lane=meet.lane_priority[i%meet.lanes]});
}
function initial() {
 const entries=structuredClone(original);
 meet.events.forEach(ev=>seed(entries.filter(r=>r.event_id===ev.id)));
 return {format:'HeatSheet/1',meet,originalEntries:original,entries,eventId:meet.events[0].id,drafts:{},history:[],future:[]};
}
let state=initial();
const current=()=>meet.events.find(ev=>ev.id===state.eventId);
const listFor=(ev=current())=>state.entries.filter(r=>r.event_id===ev.id);
const find=id=>state.entries.find(r=>r.entry_id===id);
const source=r=>original.find(x=>x.entry_id===r.entry_id);
