const original = await (await fetch('./data/meet-start.json')).json()
export const {meet,originalEntries} = original
export const key = 'heat-sheet:'+location.pathname.replace(/index\.html$/,'')+meet.date
const copy = structuredClone
const format='Heat Sheet 1'
export const racing = r=>r && r.status==='entered'
export const byId = (rows,id)=>rows.find(r=>r.entry_id===id)
export const slot = (rows,h,l)=>rows.find(r=>r.heat===h&&r.lane===l)
export const fromEvent=(state,event)=>state.entries.filter(r=>r.event_id===event)
export const countHeats=rows=>Math.max(1,...rows.map(r=>r.heat||0))
export function seedTime(text){
  let t=text.trim()
  if(!t)return ''
  const m=t.match(/^(\d{1,2}):([0-5]\d)\.(\d\d)$/)||t.match(/^(\d\d)([0-5]\d)(\d\d)$/)
  return m?m[1].padStart(2,'0')+':'+m[2]+'.'+m[3]:null
}
export function seed(rows){
  const active=rows.filter(racing).sort((a,b)=>{
    const x=a.seed_time||'~', y=b.seed_time||'~'
    return x===y?a.entry_id.localeCompare(b.entry_id):x<y?-1:1
  })
  const n=Math.max(1,Math.ceil(active.length/meet.lanes))
  active.forEach((r,i)=>{
    r.heat=n-Math.floor(i/meet.lanes)
    r.lane=meet.lane_priority[i%meet.lanes]
  })
  for(const r of rows.filter(r=>!racing(r))){
    if(r.heat>n||slot(active,r.heat,r.lane))r.heat=r.lane=null
  }
}
export function newMeet(){
  const state={format,meet,originalEntries,entries:copy(originalEntries),eventId:meet.events[0].id,history:{},drafts:{},editor:null}
  for(const event of meet.events){
    seed(fromEvent(state,event.id))
    state.history[event.id]={past:[],future:[]}
  }
  return state
}
export function scratch(r){
  r.status='scratched'
  r.prior_heat=r.heat
  r.prior_lane=r.lane
}
export function move(rows,r,h,l){
  const occupant=slot(rows,h,l)
  if(occupant&&occupant!==r){
    occupant.heat=racing(occupant)?r.heat:null
    occupant.lane=racing(occupant)?r.lane:null
  }
  r.status='entered'
  delete r.prior_heat
  delete r.prior_lane
  r.heat=h
  r.lane=l
}
export function record(state,id,label,apply){
  const rows=fromEvent(state,state.eventId)
  const before=copy(rows)
  apply(rows,byId(rows,id))
  const after=copy(rows)
  if(JSON.stringify(before)===JSON.stringify(after))return false
  const history=state.history[state.eventId]
  history.past.push({before,after,id,label})
  history.future=[]
  return true
}
export function rewind(state,undo){
  const h=state.history[state.eventId]
  const action=(undo?h.past:h.future).pop()
  if(!action)return
  const rows=action[undo?'before':'after']
  state.entries=state.entries.map(r=>r.event_id===state.eventId?copy(byId(rows,r.entry_id)):r)
  ;(undo?h.future:h.past).push(action)
  return action
}
export function readMeet(source){
  const invalid=()=>{throw new Error('Use a complete Riverside meet file saved with Export meet (.json).')}
  let s
  try{s=JSON.parse(source)}catch{invalid()}
  if(s?.format!==format||!meet.events.some(e=>e.id===s.eventId)||!Array.isArray(s.entries)||s.entries.length!==originalEntries.length||!s.drafts||!s.history)invalid()
  const matches=(orig,r,fields)=>fields.every(k=>r[k]===orig[k])
  const validSlot=(h,l)=>Number.isInteger(l)&&l>=1&&l<=meet.lanes&&Number.isInteger(h)&&h>=1&&h<=2
  for(const orig of originalEntries){
    const saved=byId(s.originalEntries,orig.entry_id)
    if(!saved||!matches(orig,saved,Object.keys(orig)))invalid()
  }
  for(const [id,t] of Object.entries(s.drafts))if(!byId(originalEntries,id)||typeof t!=='string')invalid()
  function check(rows,expected){
    if(rows.length!==expected.length)invalid()
    for(const orig of expected){
      const r=byId(rows,orig.entry_id)
      if(!r||!matches(orig,r,['swimmer_id','event_id','team','name','note'])||typeof r.seed_time!=='string'||seedTime(r.seed_time)!==r.seed_time)invalid()
      if(!racing(r)){
        if(r.status!=='scratched'||!validSlot(r.prior_heat,r.prior_lane))invalid()
        if(r.heat===null&&r.lane===null)continue
      }
      if(!validSlot(r.heat,r.lane)||slot(rows,r.heat,r.lane)!==r)invalid()
    }
  }
  for(const {id} of meet.events){
    const expected=originalEntries.filter(r=>r.event_id===id)
    check(fromEvent(s,id),expected)
    for(const stack of ['past','future']){
      const actions=s.history[id]?.[stack]
      if(!Array.isArray(actions))invalid()
      for(const a of actions){
        if(typeof a.label!=='string'||a.id&&!byId(expected,a.id))invalid()
        check(a.before,expected)
        check(a.after,expected)
      }
    }
  }
  s.meet=meet
  s.originalEntries=originalEntries
  if(!byId(fromEvent(s,s.eventId),s.editor))s.editor=null
  return s
}
export function ordered(rows){
  return rows.slice().sort((a,b)=>(a.heat??99)-(b.heat??99)||a.lane-b.lane)
}
export function csvText(state){
  const fields=['entry_id','event_id','swimmer_id','name','team','seed_time','status','note','event','heat','lane','prior_heat','prior_lane','original_seed_time']
  const quote=v=>'"'+String(v??'').replaceAll('"','""')+'"'
  const lines=[fields.join(',')]
  for(const event of meet.events){
    for(const r of ordered(fromEvent(state,event.id))){
      const row={...r,event:event.name,original_seed_time:byId(originalEntries,r.entry_id).seed_time}
      lines.push(fields.map(k=>quote(row[k])).join(','))
    }
  }
  return lines.join('\r\n')+'\r\n'
}
