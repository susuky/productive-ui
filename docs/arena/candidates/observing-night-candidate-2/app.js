'use strict'
const $ = id => document.getElementById(id)
const glyphs={
  folder:'M3 7V5h6l2 2h10v3M2 10h20l-3 9H3z',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  close:'m6 6 12 12M6 18 18 6',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  up:'m6 14 6-6 6 6',down:'m6 10 6 6 6-6',
  check:'m4 12 5 5L20 6',skip:'M5 5v14l11-7zM19 5v14',
  back:'M3 10h11a6 6 0 1 1 0 12h-4M9 4l-6 6 6 6',
  advance:'M4 12h16m-6-6 6 6-6 6',planned:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z'
}
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24')
  svg.setAttribute('aria-hidden','true')
  svg.innerHTML='<path d="'+glyphs[name]+'"/>'
  return svg
}
for(const el of document.querySelectorAll('[data-icon]'))el.prepend(icon(el.dataset.icon))
const media=matchMedia('(max-width: 840px)')
const inline=()=>media.matches
const key='observing-night:'+new URL('.', location.href).pathname
let night, selected, proposed, saved=true
const rows=new Map()
const target=()=>night.targets.find(t=>t.id===selected)
const next=()=>night.targets.find(t=>t.status==='planned')
const clean=str=>str.toLowerCase().replace(/[\s’'-]/gu,'')
const matches=t=>[t.name,t.id].some(v=>clean(v).includes(clean($('find').value)))
const names={planned:'Planned',observed:'Observed',skipped:'Skipped',next:'Next'}
const marks={planned:'planned',observed:'check',skipped:'skip',next:'advance'}

function error(message){
  $('message').firstElementChild.textContent=message
  $('message').hidden=false
}
function persist(){
  try{
    localStorage.setItem(key,JSON.stringify(night))
    saved=true
  }catch{
    saved=false
    error('Browser storage unavailable. Download the whole night to keep these changes.')
  }
  $('save').textContent=saved?'Saved locally':'Unsaved'
}
function readNight(text){
  let n
  try {n=JSON.parse(text)}catch{throw Error('Choose a valid night JSON file.')}
  const strings=(obj,keys)=>keys.every(k=>typeof obj?.[k]==='string')
  if(!strings(n,['club','site','sessionId','night']) || typeof n.synthetic!=='boolean' ||
     !Array.isArray(n.targets) || !n.targets.length ||
     n.targets.some(t=>!strings(t,['name','id','constellation','type','note']) ||
       !t.id.trim() || !Number.isFinite(t.minutes) || !['planned','observed','skipped'].includes(t.status)) ||
     new Set(n.targets.map(t=>t.id)).size!==n.targets.length)
    throw Error('Choose a night JSON file with complete session details and unique catalog IDs.')
  return n
}
function createRow(t){
  const row=document.createElement('li')
  row.innerHTML='<div class="line"><button class="pick"><span class="ordinal"></span><img alt=""><span class="label"><strong></strong><span class="id"></span></span><span class="constellation"></span><span class="minutes"></span><span class="status"></span></button><div class="move"></div></div>'
  const find=selector=>row.querySelector(selector)
  find('img').src=illustration(t)
  find('.label strong').textContent=t.name
  find('.id').textContent=t.id
  find('.constellation').textContent=t.constellation
  find('.minutes').textContent=t.minutes+' min'
  find('.pick').onclick=()=>select(inline() && selected===t.id ? null : t.id)
  for(const step of [-1,1]){
    const b=document.createElement('button')
    const dir=step<0?'up':'down'
    b.setAttribute('aria-label','Move '+t.name+' '+t.id+' '+dir+' in full queue')
    b.title='Move '+t.id+' '+dir+' in full queue'
    b.append(icon(dir))
    b.onclick=()=>{
      const index=night.targets.indexOf(t), dest=index+step
      if(!night.targets[dest])return
      const other=rows.get(night.targets[dest].id)
      const top=row.getBoundingClientRect().top
      night.targets.splice(index,1)
      night.targets.splice(dest,0,t)
      // The focused item stays attached during a swap.
      if(step<0)row.after(other)
      else row.before(other)
      persist()
      draw()
      const delta=row.getBoundingClientRect().top-top
      window.scrollBy(0,delta)
      b.scrollIntoView({block:'nearest'})
      $('feedback').textContent=t.id+' moved to position '+(dest+1)+' of '+night.targets.length
    }
    find('.move').append(b)
  }
  rows.set(t.id,row)
  return row
}
function present(n){
  night=n
  selected=(next()||n.targets[0]).id
  $('club').textContent=n.club
  $('sample').hidden=!n.synthetic
  $('meta').replaceChildren()
  for(let item of [n.night,n.site,n.sessionId]){
    const span=document.createElement('span')
    span.textContent=item
    $('meta').append(span)
  }
  $('loading').hidden=true
  $('desk').hidden=false
  $('download').disabled=false
  $('find').value=''
  $('message').hidden=true
  $('side').append($('editor'))
  rows.clear()
  $('queue').replaceChildren(...n.targets.map(createRow))
  draw()
}
function state(el,status){
  el.dataset.state=status
  el.replaceChildren(icon(marks[status]),names[status])
}
function draw(){
  const all=night.targets, first=next(), shown=all.filter(matches)
  if(selected && !shown.includes(target()))selected=null
  if(!inline() && !selected)selected=shown[0]?.id
  const count=all.filter(t=>t.status!=='planned').length
  const p=$('progress')
  p.replaceChildren()
  const segments=document.createElement('div')
  segments.className='segments'
  segments.setAttribute('aria-hidden','true')
  for(let [i,t] of all.entries()){
    const bar=document.createElement('i')
    bar.dataset.state=t.status
    segments.append(bar)
    const row=rows.get(t.id)
    row.hidden=!shown.includes(t)
    const active=t.id===selected
    row.classList.toggle('active',active)
    row.querySelector('.ordinal').textContent=String(i+1).padStart(2,'0')
    const pick=row.querySelector('.pick')
    pick.setAttribute('aria-expanded',String(active))
    pick.setAttribute('aria-controls','editor')
    state(row.querySelector('.status'),t===first?'next':t.status)
    const [up,down]=row.querySelectorAll('.move button')
    up.setAttribute('aria-disabled',String(!i))
    down.setAttribute('aria-disabled',String(i===all.length-1))
  }
  p.append(segments,count+' / '+all.length+' logged')
  const jump=$('next')
  jump.replaceChildren()
  jump.disabled=!first
  if(first){
    const name=document.createElement('b'),id=document.createElement('span')
    name.textContent=first.name
    id.textContent=first.id
    jump.append('Next',icon('advance'),id,name)
  }else jump.append(icon('check'),'Night complete')
  $('matches').textContent=$('find').value?shown.length+' of '+all.length:''
  $('clear').hidden=!$('find').value
  $('empty').hidden=shown.length>0
  const t=target()
  const panel=$('editor')
  panel.hidden=!t
  if(!t)return
  const host=inline()?rows.get(t.id):$('side')
  if(panel.parentElement!==host)host.append(panel)
  $('catalog').textContent=t.id
  $('identity').textContent=t.name
  state($('badge'),t===first?'next':t.status)
  if($('chart').getAttribute('src')!==illustration(t))$('chart').src=illustration(t)
  $('details').replaceChildren()
  for(let item of [t.type,t.constellation,t.minutes+' min est.']){
    const span=document.createElement('span')
    span.textContent=item
    $('details').append(span)
  }
  for(const [el,status] of [['observe','observed'],['skip','skipped']]){
    $(el).setAttribute('aria-pressed',String(t.status===status))
    $(el).setAttribute('aria-label',(el==='skip'?'Skip ':'Observed ')+t.id)
  }
  $('restore').hidden=t.status==='planned'
  $('restore').setAttribute('aria-label','Return to planned · '+t.id)
  $('note').setAttribute('aria-label','Notes for '+t.name+' '+t.id)
  if($('note').value!==t.note){
    $('note').value=t.note
    $('note').scrollTop=0
  }
  $('save').textContent=saved?'Saved locally':'Unsaved'
}
function select(id){
  selected=id
  draw()
  if(!id)return
  const line=rows.get(id).querySelector('.pick')
  line.focus({preventScroll:true})
  if(inline()){
    const top=line.getBoundingClientRect().top
    window.scrollBy(0,top-document.querySelector('.tools').offsetHeight-4)
  }else line.scrollIntoView({block:'nearest'})
}
function record(status){
  const t=target()
  if(t.status===status)return
  t.status=status
  persist()
  draw()
  const action=$(status==='skipped'?'skip':'observe')
  action.focus({preventScroll:true})
  action.scrollIntoView({block:'nearest'})
  $('feedback').textContent=t.id+' '+names[status]+'. '+$('next').innerText
}
$('observe').onclick=()=>record('observed')
$('skip').onclick=()=>record('skipped')
$('restore').onclick=()=>record('planned')
$('note').oninput=()=>{target().note=$('note').value;persist()}
$('next').onclick=()=>{
  if(!matches(next()))$('find').value=''
  select(next().id)
}
$('find').oninput=()=>{
  if(inline())selected=null
  draw()
  if(inline())window.scrollTo(0,0)
}
function clearSearch(){
  $('find').value=''
  draw()
  $('find').focus()
}
$('clear').onclick=clearSearch
$('reset').onclick=clearSearch
$('download').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(night,null,2)+'\n'],{type:'application/json'}))
  link.download=night.sessionId+'-'+night.night+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
$('open').onclick=()=>$('file').click()
const dialog=document.querySelector('dialog')
$('file').onchange=async()=>{
  const f=$('file').files[0]
  if(!f)return
  $('file').value=''
  try{
    proposed=readNight(await f.text())
    $('incoming').textContent=[proposed.sessionId,proposed.night,proposed.targets.length+' targets'].join(' · ')
    dialog.showModal()
  }catch(e){error(e.message)}
}
$('cancel').onclick=()=>dialog.close()
$('replace').onclick=()=>{
  dialog.close()
  present(proposed)
  persist()
  window.scrollTo(0,0)
}
$('dismiss').onclick=()=>$('message').hidden=true
media.onchange=()=>{if(night)draw()}
window.addEventListener('storage',e=>{
  if(e.key===key && e.newValue){
    const query=$('find').value, previous=selected
    present(readNight(e.newValue))
    selected=previous
    $('find').value=query
    draw()
  }
})
async function start(){
  let previous
  try{ previous=localStorage.getItem(key) }catch{saved=false}
  if(previous){
    try{return present(readNight(previous))}catch{saved=false}
  }
  try{
    const response=await fetch('night.json')
    if(!response.ok)throw Error()
    const data=readNight(await response.text())
    if(!night)present(data)
    if(!saved)error('Saved night unavailable. Open a night file or download your changes.')
  }catch{
    $('loading').hidden=true
    error('Could not load night.json. Reload the page or open a night JSON file.')
  }
}
start()
