'use strict';

const FIELDS = ['entry_id','event_id','swimmer_id','name','team','seed_time','status','note'];
const COLUMNS = [...FIELDS, 'heat','lane','prior_heat','prior_lane','original_seed_time'];
const FORMAT = 'Heat Sheet 1';
const byId = (a,b) => a.entry_id < b.entry_id ? -1 : a.entry_id > b.entry_id ? 1 : 0;
const active = e => e.status === 'entered';
const placed = e => e.heat != null && e.lane != null;
const at = (e,h,l) => e.heat === h && e.lane === l;
const locationOf = e => placed(e) ? 'H' + e.heat + ' · L' + e.lane : 'Unassigned';
const priorOf = e => e.prior_heat ? 'H' + e.prior_heat + ' · L' + e.prior_lane : 'Unassigned';
const showTime = s => s || 'Unseeded';
const isTime = s => typeof s === 'string' && (s === '' || /^\d{2}:[0-5]\d\.\d{2}$/.test(s));
function seedEvent(rows, meet) {
  const swimmers = rows.filter(active).sort((a,b) => {
    // Fixed width times sort down to the hundredth. Blanks follow all timed entries.
    const aTime = a.seed_time || '~', bTime = b.seed_time || '~';
    return aTime === bTime ? byId(a,b) : aTime < bTime ? -1 : 1;
  });
  swimmers.forEach((e,i) => {
    e.heat = Math.ceil(swimmers.length / meet.lanes) - Math.floor(i / meet.lanes);
    e.lane = meet.lane_priority[i % meet.lanes];
  });
  for(const e of rows.filter(s => !active(s))) e.heat = e.lane = null;
  markScratches(rows);
}
function markScratches(rows) {
  // Keep a scratch on its vacant lane. A replacement puts the scratch on the event list.
  for(const s of rows.filter(e => !active(e))){
    if(s.prior_heat && !rows.some(e => e!==s && at(e,s.prior_heat,s.prior_lane))){
      s.heat=s.prior_heat; s.lane=s.prior_lane;
    } else s.heat=s.lane=null;
  }
}
function move(rows,source,heat,lane) {
  const occupant = rows.find(e=>active(e)&&at(e,heat,lane));
  if(occupant) { occupant.heat=source.heat; occupant.lane=source.lane; }
  source.heat=heat; source.lane=lane;
  markScratches(rows);
}
function scratch(e) {
  e.status='scratched';
  e.prior_heat=e.heat; e.prior_lane=e.lane;
}
function restorePosition(rows,entry,meet) {
  if(placed(entry)) return {heat:entry.heat,lane:entry.lane};
  for(let heat=1;;heat++) for(const lane of meet.lane_priority)
    if(!rows.some(e=>at(e,heat,lane))) return {heat,lane};
}
function readCSV(text) {
  const rows=[];
  let record=[],field='',quoted=false;
  text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++) {
    const c=text[i];
    if(c==='"'){
      if(quoted && text[i+1]==='"'){field+='"';i++;}
      else quoted=!quoted;
    } else if(quoted) field+=c;
    else if(c===',') {record.push(field);field='';}
    else if(c==='\n'||c==='\r') {
      if(c==='\r'&&text[i+1]==='\n') i++;
      if(field||record.length) rows.push([...record,field]);
      record=[];field='';
    } else field+=c;
  }
  if(quoted) throw Error('An entry is missing a closing quote.');
  if(field||record.length) rows.push([...record,field]);
  const header=rows.shift()?.map(x=>x.trim()) || [];
  const missing=FIELDS.slice(0,6).filter(key=>!header.includes(key));
  if(missing.length) throw Error('Missing CSV columns — '+missing.join(', ')+'.');
  if(!rows.length) throw Error('The file has no entries.');
  return rows.map((fields,i)=>{
    if(fields.length!==header.length) throw Error('Check the columns in row '+(i+2)+'. Put quotes around names and teams with commas.');
    return Object.fromEntries(header.map((k,n)=>[k,fields[n]]));
  });
}
function fromCSV(text, meet) {
  const records=readCSV(text);
  const manual='heat' in records[0] && 'lane' in records[0];
  const entries=records.map(r=>{
    const e=Object.fromEntries(FIELDS.map(k=>[k,r[k]??'']));
    e.status=e.status.trim().toLowerCase()||'entered';
    e.seed_time=e.seed_time.trim();
    e.heat=r.heat?Number(r.heat):null; e.lane=r.lane?Number(r.lane):null;
    if(e.status==='scratched'){
      e.prior_heat=r.prior_heat?Number(r.prior_heat):e.heat;
      e.prior_lane=r.prior_lane?Number(r.prior_lane):e.lane;
    }
    return e;
  });
  const original_entries=entries.map((e,i)=>{
    const r=Object.fromEntries(FIELDS.map(k=>[k,e[k]]));
    if('original_seed_time' in records[i]) {r.seed_time=records[i].original_seed_time; r.status='entered';}
    return r;
  });
  if(!manual) for(const event of meet.events) seedEvent(entries.filter(e=>e.event_id===event.id),meet);
  const m={format:FORMAT,meet,entries,original_entries,drafts:{},selected_event:meet.events[0].id};
  validateMeet(m,meet);
  return m;
}
function validateMeet(m,spec){
  if(m?.format!==FORMAT||!Array.isArray(m.entries)||!m.entries.length||
      !Array.isArray(m.original_entries)||!m.meet||m.meet.lanes!==spec.lanes||
      !Array.isArray(m.meet.events)||m.meet.events.length!==spec.events.length||
      !spec.events.every((v,i)=>m.meet.events[i]?.id===v.id)||
      !spec.lane_priority.every((n,i)=>m.meet.lane_priority?.[i]===n))
    throw Error('Choose a Heat Sheet meet (.json) or a club entries CSV.');
  const ids=new Set(), laneKeys=new Set();
  for(const e of m.entries){
    if(!e || !FIELDS.every(k=>typeof e[k]==='string')|| !e.entry_id.trim()||!e.name.trim()||!e.swimmer_id.trim()||
      !spec.events.some(x=>x.id===e.event_id)|| !['entered','scratched'].includes(e.status))
      throw Error('Check the swimmer, event ID and status for '+(e?.entry_id||'each entry')+'.');
    if(ids.has(e.entry_id)) throw Error('Duplicate entry ID — '+e.entry_id+'.');
    ids.add(e.entry_id);
    if(!isTime(e.seed_time)) throw Error('Check the seed time for '+e.entry_id+'. Use mm:ss.hh or leave it blank.');
    for(let prefix of ['','prior_']) {
      const h=e[prefix+'heat'],l=e[prefix+'lane'];
      if((h!=null||l!=null)&&(!Number.isInteger(h)||h<1||h>m.entries.length||!spec.lane_priority.includes(l)))
        throw Error('Check the heat and lane for '+e.entry_id+'.');
    }
    if(placed(e)){
      const key=e.event_id+'-'+e.heat+'-'+e.lane;
      if(laneKeys.has(key)) throw Error('Two entries share a lane — '+key+'.');
      laneKeys.add(key);
    }
  }
  if(m.original_entries.length!==ids.size||!m.original_entries.every(e=>e&&ids.delete(e.entry_id)&&isTime(e.seed_time))||
       !m.drafts||!Object.values(m.drafts).every(t=>typeof t==='string'))
    throw Error('The original entries or drafts are incomplete.');
  m.meet=spec;
  if(!spec.events.some(x=>x.id===m.selected_event)) m.selected_event=spec.events[0].id;
  return m;
}
function writeCSV(m){
  const cell=s=>/[\n\r",]/.test(s)?'"'+s.replaceAll('"','""')+'"':s;
  const original=new Map(m.original_entries.map(e=>[e.entry_id,e.seed_time]));
  const data=m.meet.events.flatMap(event=>m.entries.filter(e=>e.event_id===event.id)
    .sort((a,b)=>(a.heat??Infinity)-(b.heat??Infinity)||(a.lane??Infinity)-(b.lane??Infinity)||byId(a,b)));
  const records=data.map(e=>COLUMNS.map(k=>cell(String(k==='original_seed_time'?original.get(e.entry_id):e[k]??''))).join(','));
  return [COLUMNS.join(','),...records,''].join('\r\n');
}
