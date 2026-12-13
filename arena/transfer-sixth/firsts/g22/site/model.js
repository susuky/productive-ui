// Times remain strings on disk. Integer hundredths are only used for ordering.
const fields = ['entry_id', 'event_id', 'swimmer_id', 'name', 'team', 'seed_time', 'status', 'note'];
const isString = v => typeof v === 'string';
const hasText = v => isString(v) && Boolean(v.trim());
export const validTime = value => isString(value) && (!value || /^\d\d:[0-5]\d\.\d\d$/.test(value));
export const active = e => e.status === 'entered';
export const inEvent = (plan,id) => plan.entries.filter(e => e.event_id === id);
export const occupant = (entries,heat,lane) => entries.find(e => active(e) && e.heat === heat && e.lane === lane);
function clock(value) {
  return value ? Number(value.slice(0,2))*6000 + Number(value.slice(3,5))*100 + Number(value.slice(6)) : Infinity;
}

export function seed(plan,id) {
  const list = inEvent(plan,id).filter(active);
  const {lanes,lane_priority} = plan.meet;
  list.sort((a,b) => clock(a.seed_time)-clock(b.seed_time) || a.entry_id.localeCompare(b.entry_id,'en-US'));
  const count = Math.max(1,Math.ceil(list.length/lanes));
  plan.heats[id] = count;
  list.forEach((e,i) => {
    e.heat = count - Math.floor(i/lanes);
    e.lane = lane_priority[i%lanes];
  });
}

export function place(plan,entry,heat,lane) {
  const other = occupant(inEvent(plan,entry.event_id),heat,lane);
  if (other && other !== entry) {
    other.heat = active(entry) ? entry.heat : null;
    other.lane = active(entry) ? entry.lane : null;
  }
  Object.assign(entry,{status:'entered',heat,lane});
}

// Preserve quoted commas, embedded line breaks and escaped quotes in club exports.
function parseCSV(value) {
  const records = [];
  let record = [], field = '', quoted = false;
  value = value.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  for(let i=0; i<=value.length; i++) {
    const c = value[i] ?? '\n';
    if(c === '"') {
      if(quoted && value[i+1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (!quoted && (c === ',' || c === '\n')) {
      record.push(field);
      field = '';
      if(c === '\n') {
        if (record.some(v=>v.trim())) records.push(record);
        record = [];
      }
    } else field += c;
  }
  if (quoted) throw Error('An entry has an unfinished quote.');
  const columns = (records.shift()||[]).map(s=>s.trim());
  const missing = fields.filter(c=>c!=='note' && !columns.includes(c));
  if(missing.length) throw Error(`Missing CSV columns — ${missing.join(', ')}.`);
  if(columns.includes('heat') !== columns.includes('lane')) throw Error('Include both heat and lane columns.');
  return records.map((r,i)=>{
    if(r.length!==columns.length) throw Error(`Row ${i+2} has ${r.length} fields. Use quotes around a name or team with commas.`);
    return Object.fromEntries(columns.map((k,j)=>[k,r[j]]));
  });
}

function validateMeet(meet) {
  if (!hasText(meet?.name) || !hasText(meet.date) || !Number.isFinite(Date.parse(meet.date)) ||
      !Array.isArray(meet.events) || !meet.events.length || meet.lanes !== 6 ||
      !Array.isArray(meet.lane_priority) || [...meet.lane_priority].sort().join() !== '1,2,3,4,5,6' ||
      meet.events.some(e => !hasText(e?.name) || !hasText(e.id)) ||
      new Set(meet.events.map(e=>e.id)).size !== meet.events.length)
    throw Error('Use a six-lane meet with a date, lane order and distinct events.');
}

export function readPlan(data) {
  validateMeet(data?.meet);
  const {meet,entries,originalEntries,heats,selectedEvent} = data;
  if (!Array.isArray(entries) || !entries.length || !Array.isArray(originalEntries) ||
      entries.length !== originalEntries.length || !heats) throw Error('Include both current and original entries.');
  const seen = new Set();
  const taken = new Set();
  const originals = new Map(originalEntries.map(e=>[e.entry_id,e]));
  for(const event of meet.events) {
    if(!Number.isInteger(heats[event.id]) || heats[event.id]<1 || heats[event.id]>entries.length+1)
      throw Error(`Invalid heat count in ${event.name}.`);
  }
  for(const e of entries) {
    const initial = originals.get(e?.entry_id);
    if(!initial || !hasText(e.entry_id) || seen.has(e.entry_id) ||
      !meet.events.some(event => event.id === e.event_id) ||
      !['event_id','swimmer_id','name','team'].every(k=>hasText(e[k]) && e[k]===initial[k]))
      throw Error('Check the event, swimmer and unique entry IDs in the file.');
    seen.add(e.entry_id);
    for(const row of [initial,e]) {
      if(!validTime(row.seed_time)) throw Error(`${row.entry_id} needs mm:ss.hh or an empty time.`);
      if(!['entered','scratched'].includes(row.status)) throw Error(`Unknown status for ${row.entry_id}.`);
    }
    if(e.heat === null && e.lane === null) continue;
    if(!Number.isInteger(e.heat) || e.heat < 1 || !Number.isInteger(e.lane) || e.lane<1 || e.lane>meet.lanes ||
       (active(e) && e.heat>heats[e.event_id])) throw Error(`Invalid heat or lane for ${e.entry_id}.`);
    if(!active(e)) continue; // last lane is a record, not a reservation
    const seat = JSON.stringify([e.event_id,e.heat,e.lane]);
    if(taken.has(seat)) throw Error(`Two entries share heat ${e.heat}, lane ${e.lane} in ${e.event_id}.`);
    taken.add(seat);
  }
  if (!meet.events.some(e=>e.id === selectedEvent)) data.selectedEvent = meet.events[0].id;
  if(data.draft && (!seen.has(data.draft.entry) || !isString(data.draft.time))) delete data.draft;
  return data;
}

export function fromCSV(meet,text) {
  validateMeet(meet);
  const rows = parseCSV(text);
  if(!rows.length) throw Error('The CSV has no entries.');
  const assigned = Object.hasOwn(rows[0],'heat');
  const entries = rows.map(r=>{
    const e = Object.fromEntries(fields.map(f=>[f,r[f]??'']));
    for(const k of ['heat','lane']) e[k] = r[k]?.trim() ? Number(r[k]) : null;
    return e;
  });
  const originalEntries = entries.map(({heat,lane,...r},i)=>({
    ...r, seed_time: rows[i].original_seed_time ?? r.seed_time, status: rows[i].original_status ?? r.status
  }));
  const plan = {
    format:'Heat Sheet', version:1, meet, originalEntries, entries,
    heats:Object.fromEntries(meet.events.map(({id})=>[id,1])), selectedEvent:meet.events[0].id
  };
  for(const {id} of meet.events) {
    if (!assigned) seed(plan,id);
    else {
      const current = inEvent(plan,id);
      plan.heats[id] = Math.max(1,Math.ceil(current.filter(active).length/meet.lanes),
        ...current.filter(active).map(e=>e.heat), ...rows.filter(r=>r.event_id===id).map(r=>Number(r.heat_count||0)));
    }
  }
  return readPlan(plan);
}

export function toCSV(plan) {
  const keys = [...fields,'heat','lane','original_seed_time','original_status','heat_count'];
  const quote = value => {
    const s = String(value??'');
    return /[,"\r\n]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s;
  };
  const originals = new Map(plan.originalEntries.map(e=>[e.entry_id,e]));
  const rows = plan.entries.map(e=>{
    const source = originals.get(e.entry_id);
    const row = {...e, original_seed_time:source.seed_time,original_status:source.status,heat_count:plan.heats[e.event_id]};
    return keys.map(k=>quote(row[k])).join(',');
  });
  return [keys.join(','),...rows,''].join('\r\n');
}

