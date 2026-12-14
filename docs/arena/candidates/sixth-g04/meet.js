// Time order and ties use the fixed-width clock exactly as entered.
export const clock = /^(?:[0-9]{2}:[0-5][0-9]\.[0-9]{2})?$/
export const format = 'heat-sheet/1'
const columns = ['entry_id','event_id','swimmer_id','name','team','seed_time','status','note']
const csvFields = [...columns,'heat','lane','original_seed_time']
export const active = r => r.status === 'entered'
export const inEvent = (records,id) => records.filter(r => r.event_id === id)
export const spot = r => r.heat ? 'Heat '+r.heat+' · Lane '+r.lane : 'Unassigned'
export function reseed(records, eventId, priority) {
  const swimmers = inEvent(records,eventId).filter(active).sort((a,b)=>{
    const left = a.seed_time || '~', right = b.seed_time || '~'
    if (left !== right) return left < right ? -1 : 1
    return a.entry_id < b.entry_id ? -1 : 1
  })
  const heats = Math.ceil(swimmers.length / priority.length)
  swimmers.forEach((r,i)=>{
    r.heat = heats - Math.floor(i/priority.length)
    r.lane = priority[i % priority.length]
  })
}
function requireValue(ok, hint) { if (!ok) throw new Error(hint) }
// CSV keeps commas, doubled quotes and line breaks inside quoted names, teams and notes.
function parseCSV(source) {
  const rows = []
  let row = [], value = '', state = 'field'
  for (let i=0;i<source.length;i++) {
    const c=source[i]
    if (state==='quoted') {
      if(c!=='"') value+=c
      else if (source[i+1]==='"') {value+='"'; i++}
      else state='closed'
    } else if (c===',' || c==='\r' || c==='\n') {
      row.push(value); value=''; state='field'
      if (c!==',') {
        if(row.length>1 || row[0].trim()) rows.push(row)
        row=[]
        if(c==='\r' && source[i+1]==='\n') i++
      }
    } else if (c==='"' && !value && state==='field') state='quoted'
    else {
      requireValue(state!=='closed' && c!=='"', 'Check quotes in row '+(rows.length+1)+'.')
      value+=c
    }
  }
  requireValue(state!=='quoted','Close the quoted field in row '+(rows.length+1)+'.')
  if(row.length || value || state==='closed') rows.push([...row,value])
  const header=(rows.shift() || []).map(h=>h.trim())
  for(const key of columns.slice(0,6)) requireValue(header.includes(key),'CSV needs the '+key+' column.')
  requireValue(new Set(header).size===header.length,'Each column needs a unique name.')
  requireValue(header.includes('lane')===header.includes('heat'),'Include both heat and lane columns.')
  return rows.map((data,i)=>{
    requireValue(data.length===header.length,'Check the number of fields in row '+(i+2)+'.')
    const obj=Object.fromEntries(header.map((k,j)=>[k,data[j]]))
    obj.status ||= 'entered'
    obj.note ??= ''
    if(header.includes('lane')) for(const key of ['heat','lane']){
      requireValue(/^\d*$/.test(obj[key]),'Check '+key+' in row '+(i+2)+'.')
      obj[key]=obj[key]==='' ? null : Number(obj[key])
    }
    return obj
  })
}
function checkEntries(records, meet, placements) {
  requireValue(Array.isArray(records) && records.length,'Include at least one entry.')
  const ids=new Set(), lanes=new Set(), swimmers=new Set()
  for(const [i,r] of records.entries()){
    requireValue(columns.slice(0,5).every(k=>typeof r?.[k]==='string' && r[k].trim()),'Missing identity or team in entry '+(i+1)+'.')
    requireValue(!ids.has(r.entry_id),'Duplicate entry ID '+r.entry_id+'.'); ids.add(r.entry_id)
    const swimmer=r.event_id+'|'+r.swimmer_id
    requireValue(!swimmers.has(swimmer),'Duplicate swimmer '+r.swimmer_id+' in '+r.event_id+'.'); swimmers.add(swimmer)
    requireValue(meet.events.some(e=>e.id===r.event_id),'Unknown event for '+r.entry_id+'.')
    requireValue(typeof r.seed_time==='string' && clock.test(r.seed_time),'Use mm:ss.hh or leave time blank for '+r.entry_id+'.')
    requireValue(['entered','scratched'].includes(r.status),'Use entered or scratched for '+r.entry_id+'.')
    if(!placements || (r.heat===null && r.lane===null)) continue
    requireValue(Number.isInteger(r.heat) && r.heat>0 && r.heat<=records.length && meet.lane_priority.includes(r.lane),'Invalid heat or lane for '+r.entry_id+'.')
    if(active(r)){
      const key=r.event_id+'/'+r.heat+'/'+r.lane
      requireValue(!lanes.has(key),'Two entries in '+r.event_id+', '+spot(r)+'.');lanes.add(key)
    }
  }
  return ids
}
export function readFile(source, meet, json) {
  source=source.replace(/^\uFEFF/,'')
  if(json) {
    let doc
    try { doc=JSON.parse(source) } catch { throw new Error('Choose a complete Heat Sheet JSON file.') }
    requireValue(doc?.format===format && doc.meet?.name===meet.name && doc.meet?.date===meet.date && doc.meet?.lanes===meet.lanes,'Choose a Heat Sheet file for '+meet.name+'.')
    const ids=checkEntries(doc.entries,meet,true)
    const originals=checkEntries(doc.originalEntries,meet,false)
    requireValue(ids.size===originals.size && doc.originalEntries.every(r=>doc.entries.some(x=>x.entry_id===r.entry_id && x.event_id===r.event_id && x.swimmer_id===r.swimmer_id)), 'Match each swimmer to their original entry.')
    requireValue(Array.isArray(doc.drafts) && doc.drafts.every(d=>ids.has(d.entry_id) && typeof d.seed_time==='string'),'Check the unfinished times in this meet.')
    requireValue(meet.events.some(e=>e.id===doc.activeEvent),'Choose a file with a valid event.')
    return {format,meet,originalEntries:doc.originalEntries,entries:doc.entries,drafts:doc.drafts,activeEvent:doc.activeEvent}
  }
  const input=parseCSV(source)
  const entries=input.map(({original_seed_time,...r})=>({heat:null,lane:null,...r}))
  checkEntries(entries,meet,true)
  const originalEntries=input.map(({heat,lane,original_seed_time,...r})=>({...r,seed_time:original_seed_time ?? r.seed_time}))
  checkEntries(originalEntries,meet,false)
  if(!('heat' in input[0])) for(const event of meet.events) reseed(entries,event.id,meet.lane_priority)
  return {format,meet,entries,originalEntries,activeEvent:input[0].event_id,drafts:[]}
}
export function exportCSV(doc) {
  const quote = v => /[,"\r\n]/.test(v) ? '"'+String(v).replaceAll('"','""')+'"' : v
  const rows=doc.entries.map(r=>{
    const original=doc.originalEntries.find(x=>x.entry_id===r.entry_id)
    return csvFields.map(k=>quote(k==='original_seed_time' ? original.seed_time : r[k] ?? '')).join(',')
  })
  return [csvFields.join(','),...rows].join('\r\n')+'\r\n'
}
