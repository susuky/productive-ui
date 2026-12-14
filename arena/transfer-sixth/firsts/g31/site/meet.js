'use strict';
const fields = ['entry_id','event_id','swimmer_id','name','team','seed_time','status','note'];
const place = ['heat','lane','prior_heat','prior_lane'];
const validTime = value => typeof value==='string' && (!value || /^\d\d:[0-5]\d\.\d\d$/.test(value));
const active = entry => entry.status === 'entered';
const byLane = (a,b) => a.heat-b.heat || a.lane-b.lane;
const atLane = (entries,h,l) => entries.find(e=>e.heat===h && e.lane===l && active(e));
const inEvent = (data,id) => data.entries.filter(e=>e.event_id===id);
const findEntry = (data,id) => data.entries.find(e=>e.entry_id===id);
const eventName = id => club.events.find(e=>e.id===id).name;
const heatCount = list => Math.max(1,Math.ceil(list.filter(active).length/club.lanes),
  ...list.map(e=>e.heat||0), ...list.filter(e=>!active(e)).map(e=>e.prior_heat||0));
const sequence = n => Array.from({length:n},(_,i)=>i+1);
const format = 'Riverside Heat Sheet 1';
let club;

// Fixed-width clocks sort lexically, including the final hundredth.
function seed(entries) {
  const sorted=entries.filter(active).sort((a,b)=>{
    const av=a.seed_time || '~', bv=b.seed_time || '~';
    if(av!==bv) return av<bv ? -1 : 1;
    return a.entry_id<b.entry_id ? -1 : a.entry_id>b.entry_id ? 1 : 0;
  });
  const total=Math.ceil(sorted.length/club.lanes);
  sorted.forEach((entry,i)=>{
    entry.heat=total-Math.floor(i/club.lanes);
    entry.lane=club.lane_priority[i%club.lanes];
    entry.prior_heat=entry.prior_lane=null;
  });
}

function requireValue(value,message) {
  if(!value) throw new Error(message);
}
function validateEntries(entries,original=false) {
  requireValue(Array.isArray(entries)&&entries.length,'The file has no entries.');
  const ids=new Set(), swimmers=new Set(), lanes=new Set();
  for(const [index,e] of entries.entries()){
    const label='Entry '+(index+1);
    requireValue(e && fields.every(k=>typeof e[k]==='string') && fields.slice(0,5).every(k=>e[k].trim()),label+' needs an ID, event, swimmer, name and team.');
    requireValue(club.events.some(ev=>ev.id===e.event_id),label+' has an unknown event.');
    const swimmer=JSON.stringify([e.event_id,e.swimmer_id]);
    requireValue(!ids.has(e.entry_id) && !swimmers.has(swimmer),label+' repeats an entry or swimmer in this event.');
    ids.add(e.entry_id); swimmers.add(swimmer);
    requireValue(validTime(e.seed_time),label+' needs a time in mm:ss.hh or a blank.');
    requireValue(['entered','scratched'].includes(e.status),label+' needs entered or scratched status.');
    if(original)continue;
    for(const [h,l] of [[e.heat,e.lane],[e.prior_heat,e.prior_lane]]) {
      requireValue((h===null && l===null) || (Number.isInteger(l)&&l>=1&&l<=club.lanes && Number.isInteger(h)&&h>=1&&h<=entries.length),label+' has an invalid heat or lane.');
    }
    requireValue(active(e)||e.heat===null,label+' has a scratch occupying a lane.');
    if(e.heat){
      const position=[e.event_id,e.heat,e.lane].join('/');
      requireValue(!lanes.has(position),label+' repeats an occupied lane.');
      lanes.add(position);
    }
  }
}
function parseRows(text){
  const rows=[]; let row=[],field='',quoted=false,closed=false;
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  for(let i=0;i<=text.length;i++){
    const c=text[i]??'\n';
    if(quoted){
      if(c==='"' && text[i+1]==='"'){field+='"';i++}
      else if(c==='"'){quoted=false;closed=true}
      else field+=c;
    }else if(c===','||c==='\n'){
      row.push(field); field=''; closed=false;
      if(c==='\n'){if(row.length>1||row[0])rows.push(row);row=[];}
    }else if(c==='"' && field==='' && !closed)quoted=true;
    else{
      requireValue(c!=='"' && !closed,'Check the CSV quotation marks near row '+(rows.length+1)+'.');
      field+=c;
    }
  }
  requireValue(!quoted,'The CSV ends inside a quoted field.');
  return rows;
}
function fromCSV(text){
  const [headers,...rows]=parseRows(text);
  requireValue(headers && fields.every(k=>headers.includes(k)) && new Set(headers).size===headers.length,'Use the column names in the starting entries CSV.');
  const assigned=place.some(k=>headers.includes(k));
  requireValue(!assigned || place.every(k=>headers.includes(k)), 'The assignment columns are incomplete.');
  const originalEntries=[];
  const entries=rows.map((values,i)=>{
    requireValue(values.length===headers.length,'Check column count on row '+(i+2)+'.');
    const cell=k=>values[headers.indexOf(k)];
    const entry=Object.fromEntries(fields.map(k=>[k,cell(k)]));
    originalEntries.push({...entry,seed_time:cell('original_seed_time')??entry.seed_time,status:cell('original_status')??entry.status});
    for(const key of place)entry[key]=cell(key)?Number(cell(key)):null;
    return entry;
  });
  validateEntries(originalEntries,true);validateEntries(entries);
  const data={format,meet:club,originalEntries,entries};
  if(!assigned)for(const event of club.events)seed(inEvent(data,event.id));
  return data;
}
function toCSV(data){
  const names=[...fields,...place,'original_seed_time','original_status'];
  const quote=v=> /[",\n\r]/.test(v)?'"'+v.replaceAll('"','""')+'"':v;
  return [names,...data.entries.map(e=>{
    const original=data.originalEntries.find(o=>o.entry_id===e.entry_id);
    return [...fields,...place].map(k=>e[k]).concat(original.seed_time,original.status);
  })].map(row=>row.map(v=>quote(String(v??''))).join(',')).join('\r\n')+'\r\n';
}

function checkData(data){
  requireValue(data?.format===format && data.meet?.name===club.name && data.meet?.date===club.date && data.meet?.lanes===club.lanes && club.events.every(({id,name})=>data.meet.events?.some(e=>e.id===id&&e.name===name)), 'Choose a Heat Sheet file for this meet.');
  validateEntries(data.originalEntries,true);
  validateEntries(data.entries);
  requireValue(data.entries.length===data.originalEntries.length && data.originalEntries.every(o=>{
    const e=findEntry(data,o.entry_id);
    return e && ['event_id','name','team','swimmer_id','note'].every(k=>e[k]===o[k]);
  }),'The starting records do not match the current entries.');
  return {format,meet:club,entries:data.entries,originalEntries:data.originalEntries};
}
function scratch(entry){
  entry.prior_heat=entry.heat; entry.prior_lane=entry.lane;
  entry.heat=null; entry.lane=null; entry.status='scratched';
}
function reinstate(entry,entries){
  entry.status='entered';
  if(entry.prior_heat && !atLane(entries,entry.prior_heat,entry.prior_lane)){
    entry.heat=entry.prior_heat; entry.lane=entry.prior_lane;
  }
  entry.prior_heat=entry.prior_lane=null;
}
function move(entry,entries,heat,lane){
  const target=atLane(entries,heat,lane);
  if(target){target.heat=entry.heat;target.lane=entry.lane}
  entry.heat=heat;entry.lane=lane;
}
