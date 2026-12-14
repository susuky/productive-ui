// Seed times stay as strings in storage and are compared in integer hundredths.
export const timePattern = /^\d{2}:[0-5]\d\.\d{2}$/;
function hundredths(value) {
  return value ? Number(value.slice(0, 2)) * 6000 + Number(value.slice(3, 5)) * 100 + Number(value.slice(6)) : Infinity;
}

export function eventRows(doc, eventId) {
  return doc.entries.filter(e => e.event_id === eventId);
}
export function atLane(doc, eventId, heat, lane) {
  return doc.entries.find(e => e.event_id === eventId && e.heat === heat && e.lane === lane);
}
export const scratched = e => e?.status === 'scratched';

function place(entry, heat, lane) {
  entry.heat = heat;
  entry.lane = lane;
}

export function seed(doc, id) {
  const rows = eventRows(doc, id);
  const active = rows.filter(e => !scratched(e)).sort((a,b) =>
    hundredths(a.seed_time) - hundredths(b.seed_time) ||
    (a.entry_id < b.entry_id ? -1 : a.entry_id > b.entry_id ? 1 : 0));
  const {lanes, lane_priority} = doc.meet;
  const n = Math.ceil(active.length / lanes);
  doc.heatCounts[id] = n;
  for (const row of rows) place(row, null, null);
  active.forEach((row, pos) => place(row, n - Math.floor(pos / lanes), lane_priority[pos % lanes]));
  for (const row of rows.filter(scratched)) {
    if (row.previous_heat && row.previous_heat <= n && !atLane(doc, id, row.previous_heat, row.previous_lane))
      place(row, row.previous_heat, row.previous_lane);
  }
}

export function move(doc, row, heat, lane) {
  const target = heat ? atLane(doc, row.event_id, heat, lane) : null;
  if (target === row) return;
  if (target) {
    if (scratched(target)) place(target, null, null);
    else place(target, row.heat, row.lane);
  }
  place(row, heat, lane);
}

export function changeStatus(doc, row) {
  if (scratched(row)) {
    row.status = 'entered';
    if (!row.heat && row.previous_heat && row.previous_heat <= doc.heatCounts[row.event_id] &&
        !atLane(doc, row.event_id, row.previous_heat, row.previous_lane))
      place(row, row.previous_heat, row.previous_lane);
    row.previous_heat = row.previous_lane = null;
  } else {
    row.status = 'scratched';
    row.previous_heat = row.heat;
    row.previous_lane = row.lane;
  }
}

const originalFields = ['entry_id','event_id','swimmer_id','name','team','seed_time','status','note'];
const csvFields = [...originalFields, 'heat', 'lane', 'previous_heat', 'previous_lane', 'original_seed_time', 'original_status'];
const format = 'Heat Sheet v1';

function parseCSV(text) {
  const rows = [];
  let line = [], field = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i+1] === '"') {field += '"'; i++;}
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && !field) quoted = true;
    else if (c === ',') {line.push(field); field = '';}
    else if (c === '\n' || c === '\r') {
      if (line.length || field.trim()) rows.push([...line, field]);
      line = []; field = '';
      if (c === '\r' && text[i+1] === '\n') i++;
    } else field += c;
  }
  if (quoted) throw Error('Unclosed double quote in the CSV.');
  if (line.length || field.trim()) rows.push([...line, field]);
  return rows;
}

function checkEntries(doc) {
  const events = doc.meet.events.map(e => e.id);
  const ids = new Set(), slots = new Set();
  if (!Array.isArray(doc.entries) || !doc.entries.length) throw Error('The meet file has no entries.');
  for (const [i,row] of doc.entries.entries()) {
    const id = row.entry_id;
    if (!id || !row.swimmer_id || !row.name || !events.includes(row.event_id))
      throw Error('Entry ' + (i+1) + ' needs an ID, swimmer, name and known event.');
    if (ids.has(id)) throw Error('Duplicate entry ID ' + id + '.');
    ids.add(id);
    if (typeof row.seed_time !== 'string' || row.seed_time && !timePattern.test(row.seed_time))
      throw Error(id + ' needs a time like 00:32.40 or a blank.');
    if (!['entered','scratched'].includes(row.status)) throw Error('Unknown status for ' + id + '.');
    if (row.heat == null && row.lane == null) continue;
    if (!Number.isInteger(row.heat) || row.heat < 1 || row.heat > doc.heatCounts[row.event_id] ||
        !Number.isInteger(row.lane) || row.lane < 1 || row.lane > doc.meet.lanes)
      throw Error('Invalid heat or lane for ' + id + '.');
    const slot = [row.event_id, row.heat, row.lane].join('-');
    if (slots.has(slot)) throw Error('Duplicate placement at ' + slot + '.');
    slots.add(slot);
  }
}

export function openCSV(text, meet) {
  const [header = [], ...lines] = parseCSV(text);
  const fields = header.map(f => f.trim().toLowerCase());
  for (const f of originalFields.slice(0,6)) if (!fields.includes(f)) throw Error('Missing CSV column ' + f + '.');
  const doc = {format, meet, entries: [], originalEntries: [], heatCounts: {}};
  for (const [i,line] of lines.entries()) {
    if (line.length !== fields.length) throw Error('Check the number of columns on CSV row ' + (i+2) + '.');
    const read = f => line[fields.indexOf(f)] ?? '';
    const row = Object.fromEntries(originalFields.map(f => [f, read(f)]));
    row.status = row.status.trim().toLowerCase() || 'entered';
    if (row.status === 'scratch') row.status = 'scratched';
    row.seed_time = row.seed_time.trim();
    const original = {...row};
    if (fields.includes('original_seed_time')) original.seed_time = read('original_seed_time');
    if (fields.includes('original_status')) original.status = read('original_status');
    doc.originalEntries.push(original);
    for (const key of ['heat','lane','previous_heat','previous_lane'])
      row[key] = read(key).trim() ? Number(read(key)) : null;
    if (scratched(row) && row.heat) {
      row.previous_heat ??= row.heat;
      row.previous_lane ??= row.lane;
    }
    doc.entries.push(row);
  }
  for (const event of meet.events) {
    const entries = eventRows(doc, event.id);
    doc.heatCounts[event.id] = Math.max(0, ...entries.map(e => e.heat || 0));
  }
  checkEntries(doc);
  if (!fields.includes('heat') && !fields.includes('lane')) {
    for (const e of meet.events) seed(doc, e.id);
  }
  return doc;
}

export function openJSON(text) {
  const doc = JSON.parse(text);
  if (doc?.format !== format || !doc?.meet?.events?.length || !doc?.heatCounts ||
      !Array.isArray(doc.originalEntries)) throw Error('Select a Heat Sheet meet file exported as JSON.');
  checkEntries(doc);
  return doc;
}

export function exportCSV(doc) {
  const quote = field => {
    const s = String(field ?? '');
    return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s;
  };
  const lines = doc.entries.map(e => {
    const start = doc.originalEntries.find(o => o.entry_id === e.entry_id);
    const row = {...e, original_seed_time: start.seed_time, original_status: start.status};
    return csvFields.map(key => quote(row[key])).join(',');
  });
  return [csvFields.join(','), ...lines].join('\r\n') + '\r\n';
}
