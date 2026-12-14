export const copy = value => JSON.parse(JSON.stringify(value))
export const validTime = value => typeof value === 'string' && (value === '' || /^\d{2}:[0-5]\d\.\d{2}$/.test(value))
export const active = row => row.status === 'entered'
export const placed = row => active(row) && row.heat !== null
export const rowsOf = (state, event) => state.entries.filter(r => r.event_id === event)
export const slot = (rows, heat, lane) => rows.find(r => active(r) && r.heat === heat && r.lane === lane)
export const previous = (rows, heat, lane) => rows.find(r => !active(r) && r.previous_heat === heat && r.previous_lane === lane)
export const byId = (state, id) => state.entries.find(r => r.entry_id === id)
export const hasDraft = (state, id) => Object.hasOwn(state.drafts, id)
const required = ['entry_id','event_id','swimmer_id','name','team','seed_time','status']
function requireThat(condition, message) { if (!condition) throw Error(message) }

// Fixed-width clock strings compare exactly, including both hundredths digits.
export function seed(state, event) {
  const rows = rowsOf(state, event).filter(active)
  rows.sort((a,b) => {
    const aTime = a.seed_time || '~', bTime = b.seed_time || '~'
    return aTime < bTime ? -1 : aTime > bTime ? 1 : a.entry_id < b.entry_id ? -1 : a.entry_id > b.entry_id ? 1 : 0
  })
  const { lanes, lane_priority } = state.meet
  const count = Math.max(1, Math.ceil(rows.length / lanes))
  state.heats[event] = count
  rows.forEach((r, i) => {
    r.heat = count - Math.floor(i / lanes)
    r.lane = lane_priority[i % lanes]
  })
}
export function move(state, id, heat, lane) {
  const row = byId(state, id)
  const occupied = slot(rowsOf(state, row.event_id), heat, lane)
  if (occupied) {
    occupied.heat = row.heat
    occupied.lane = row.lane
  }
  row.heat = heat
  row.lane = lane
}
export function scratch(row) {
  row.previous_heat = row.heat
  row.previous_lane = row.lane
  row.status = 'scratched'
  row.heat = row.lane = null
}
export function freeLane(state, row) {
  const event = row.event_id, rows = rowsOf(state, event)
  const oldHeat = row.previous_heat, oldLane = row.previous_lane
  if (oldHeat && oldHeat <= state.heats[event] && !slot(rows, oldHeat, oldLane)) return [oldHeat, oldLane]
  for (let heat = 1; heat <= state.heats[event]; heat++) {
    for (let lane of state.meet.lane_priority) if (!slot(rows, heat, lane)) return [heat, lane]
  }
  return [state.heats[event] + 1, state.meet.lane_priority[0]]
}
export function restore(state, row) {
  const [heat, lane] = freeLane(state, row)
  state.heats[row.event_id] = Math.max(state.heats[row.event_id], heat)
  Object.assign(row, { heat, lane, status:'entered', previous_heat:null, previous_lane:null })
}

function columns(text) {
  const rows = []
  let line = [], field = '', quoted = false
  text = text.replace(/^\uFEFF/,'')
  for (let i = 0; i <= text.length; i++) {
    const c = i === text.length ? '\n' : text[i]
    if (c === '"') {
      if (quoted && text[i+1] === '"') { field += '"'; i++ }
      else quoted = !quoted
    } else if (!quoted && (c === ',' || c === '\n' || c === '\r')) {
      line.push(field)
      field = ''
      if (c !== ',') {
        if (line.some(x => x !== '')) rows.push(line)
        line = []
        if (c === '\r' && text[i+1] === '\n') i++
      }
    } else field += c
  }
  requireThat(!quoted && rows.length > 1, 'Choose an entries CSV with a header and at least one complete entry.')
  const header = rows.shift().map(x => x.trim())
  requireThat(required.every(k => header.includes(k)), 'CSV needs these columns: '+required.join(', ')+'.')
  requireThat(header.includes('heat') === header.includes('lane'), 'CSV needs both heat and lane columns, or neither.')
  return rows.map((cells,i) => {
    requireThat(cells.length === header.length, 'Check the number of fields in CSV row '+(i+2)+'.')
    return Object.fromEntries(header.map((k, j) => [k, cells[j]]))
  })
}
export function fromCSV(meet, text) {
  const parsed = columns(text)
  const withLanes = Object.hasOwn(parsed[0], 'heat')
  const state = { meet, original_entries:[], entries:[], heats:{}, drafts:{}, current_event:parsed[0].event_id }
  const numeric = v => !v ? null : Number(v)
  for (const item of parsed) {
    const row = Object.fromEntries([...required,'note'].map(k => [k, item[k] ?? '']))
    state.original_entries.push({...row, status:item.original_status ?? 'entered', seed_time:item.original_seed_time ?? row.seed_time})
    Object.assign(row, { heat:numeric(item.heat), lane:numeric(item.lane), previous_heat:numeric(item.previous_heat), previous_lane:numeric(item.previous_lane) })
    if (row.status === 'scratched' && row.heat && row.lane) scratch(row)
    if (item.draft_pending === 'yes') Object.defineProperty(state.drafts, row.entry_id, {value:item.draft_seed_time ?? '', enumerable:true, configurable:true, writable:true})
    state.entries.push(row)
  }
  for (const {id} of meet.events) {
    const eventRows = rowsOf(state,id)
    const occupied = eventRows.filter(placed)
    state.heats[id] = Math.max(1,Math.ceil(eventRows.filter(active).length/meet.lanes),...occupied.map(r => r.heat),...parsed.filter(r => r.event_id === id).map(r => numeric(r.heat_count) || 0))
    if (!withLanes) seed(state, id)
  }
  return check(state, meet)
}
function check(state, meet) {
  const invalid = 'This file is missing meet data. Choose a Heat Sheet JSON or entries CSV.'
  requireThat(state?.meet?.lanes === meet.lanes && Array.isArray(state.meet.events) && Array.isArray(state.meet.lane_priority) && state.meet.lane_priority.join(',') === meet.lane_priority.join(','), invalid)
  requireThat(typeof state.meet.name === 'string' && typeof state.meet.date === 'string' && state.meet.events.length === meet.events.length && state.meet.events.every((item,i) => item.id === meet.events[i].id && typeof item.name === 'string'), invalid)
  requireThat(state.heats && state.drafts && typeof state.drafts === 'object' && !Array.isArray(state.drafts) && Array.isArray(state.entries) && state.entries.length > 0 && Array.isArray(state.original_entries) && state.original_entries.length === state.entries.length, invalid)
  const ids = new Set(), seats = new Set()
  const originals = new Map(state.original_entries.map(o => [o.entry_id, o]))
  const events = meet.events.map(e => e.id)
  requireThat(events.includes(state.current_event) && events.every(e => Number.isInteger(state.heats[e]) && state.heats[e] >= 1 && state.heats[e] <= state.entries.length+1), invalid)
  const validSlot = (h, l, max) => h === null && l === null || Number.isInteger(h) && h >= 1 && h <= max && Number.isInteger(l) && l >= 1 && l <= meet.lanes
  for (const r of state.entries) {
    const orig = originals.get(r.entry_id)
    requireThat(required.every(k => typeof r[k] === 'string') && r.name.trim() && r.entry_id.trim() && r.swimmer_id.trim() && events.includes(r.event_id) && ['entered','scratched'].includes(r.status), 'Check the entry ID, swimmer, event and status in each row.')
    requireThat(!ids.has(r.entry_id), 'Duplicate entry ID: '+r.entry_id+'.')
    ids.add(r.entry_id)
    requireThat(orig && orig.event_id === r.event_id && orig.swimmer_id === r.swimmer_id, invalid)
    requireThat(validTime(r.seed_time) && validTime(orig.seed_time), 'Check the time for '+r.entry_id+'. Use mm:ss.hh or leave it blank.')
    requireThat(validSlot(r.heat, r.lane, state.heats[r.event_id]) && validSlot(r.previous_heat,r.previous_lane,state.entries.length+1) && (active(r) || r.heat === null), 'Check the heat and lane for '+r.entry_id+'.')
    if (placed(r)) {
      const key = [r.event_id,r.heat,r.lane].join('/')
      requireThat(!seats.has(key), 'Two entries are assigned to the same lane in '+r.event_id+', heat '+r.heat+'.')
      seats.add(key)
    }
  }
  requireThat(Object.entries(state.drafts).every(([id,value]) => ids.has(id) && typeof value === 'string'), invalid)
  return state
}
export function asCSV(state) {
  const fields = [...required,'note','heat','lane','previous_heat','previous_lane','event_name','original_seed_time','original_status','draft_pending','draft_seed_time','heat_count']
  const quote = value => {
    const s = String(value ?? '')
    return /[",\n\r]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s
  }
  const lines = [fields.join(',')]
  for (const e of state.meet.events) {
    const rows = rowsOf(state, e.id).sort((a,b) => (a.heat || Infinity) - (b.heat || Infinity) || a.lane - b.lane)
    for (const r of rows) {
      const original = state.original_entries.find(o => o.entry_id === r.entry_id)
      const row = {...r, event_name:e.name, original_seed_time:original.seed_time, original_status:original.status, draft_pending:hasDraft(state,r.entry_id)?'yes':'no', draft_seed_time:state.drafts[r.entry_id] ?? '', heat_count:state.heats[e.id]}
      lines.push(fields.map(key => quote(row[key])).join(','))
    }
  }
  return lines.join('\r\n') + '\r\n'
}
export function portable(state, undo = [], redo = []) {
  return {format:'Heat Sheet',version:1,...state,undo,redo}
}
export function openJSON(text, meet) {
  let data
  try { data = JSON.parse(text) } catch { throw Error('The JSON file is incomplete. Choose a saved Heat Sheet meet.') }
  const {format,version,undo,redo,...state} = data || {}
  requireThat(format === 'Heat Sheet' && version === 1 && Array.isArray(undo) && Array.isArray(redo),'Choose a meet exported by Heat Sheet.')
  check(state,meet)
  for (const step of [...undo,...redo]) {
    requireThat(typeof step.label === 'string','This file has incomplete edit history.')
    check(step.state,meet)
  }
  return {state,undo,redo}
}
