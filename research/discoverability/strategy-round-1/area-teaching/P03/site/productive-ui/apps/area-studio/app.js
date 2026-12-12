'use strict'
const $=id=>document.getElementById(id)
const G=Geometry, board=$('board'), key='area-studio.notebook'
const colors=['#ffd354','#fa8874','#82d6bd','#bcabff','#f6aee3','#9edbff']
const blue='#3047bd'
const fresh=task=>({task,actions:[],selected:0,mode:'cut',note:'',guess:''})
let book={index:0,pages:G.tasks.map((_,i)=>fresh(i))}
let pieces,flight=null,first=null,drag=null,cursor,aim=false,hint=false,previous=null,lastFailure=''
const page=()=>book.pages[book.index]
const task=()=>G.tasks[book.index]
const complete=()=>G.solved(pieces,task())
const color=i=>colors[i%colors.length]
const bounds=([x,y])=>[Math.max(0,Math.min(12,x)),Math.max(0,Math.min(9,y))]
const areaText=n=>(Math.abs(n-Number(n.toFixed(3)))<1e-8?'':'≈ ')+Number(n.toFixed(3))
function save(){
  try{
    localStorage.setItem(key,JSON.stringify(book))
    $('saved').textContent='Saved locally'
    if(lastFailure){$('error').hidden=true;lastFailure=''}
  }catch{
    lastFailure='Changes are unsaved. Download this project from Files or free browser space.'
    $('error').textContent=lastFailure
    $('error').hidden=false
    $('saved').textContent='Unsaved'
  }
}
function message(text,failed=false){
  $('help').classList.toggle('failed',failed)
  $('help').textContent=text
}
function guidance(){
  if(hint)return message(task().steps.join(' '))
  if(first)return message('From '+G.position(first)+' · Choose the other end of the cut.')
  if(complete())return message('It fits! Count the rows and columns in your rectangle.')
  if(page().mode==='cut')message('Cut from edge to edge. Drag or tap two grid points.')
  else message('Move '+G.label(page().selected)+' into the dashed outline. Drag or use the arrows.')
}
function line(a,b,stroke=blue,dash='.14 .09'){
  return '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+stroke+'" stroke-width=".075" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'
}
function dot(point,r=.13){
  return '<circle cx="'+point[0]+'" cy="'+point[1]+'" r="'+r+'" fill="white" stroke="'+blue+'" stroke-width=".065"/>'
}
function polygon(poly,i,selected=false,invalid=false){
  const center=[0,1].map(k=>poly.reduce((s,p)=>s+p[k],0)/poly.length)
  const shape='<polygon points="'+poly.map(p=>p.join(',')).join(' ')+'" fill="'+(invalid?'#ff867e':color(i))+'" stroke="'+(invalid?'#a21a18':selected?blue:'#273860')+'" stroke-width="'+(selected?'.095':'.058')+'" stroke-linejoin="round"/>'
  const tag=G.area(poly)>=1.45?'<text class="letter" x="'+center[0]+'" y="'+center[1]+'" dy=".34em">'+G.label(i)+'</text>':''
  return shape+tag
}
function picture(figures,{target=true,selected=-1,hints=false,id='live',invalid=false}={}){
  const [x,y,w,h]=task().box
  const targetRect='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'
  const group=figures.map((poly,i)=>polygon(poly,i,i===selected,invalid&&i===selected)).join('')
  let ticks=''
  for(let n=0;n<=12;n++){
    if(n%2===0)ticks+='<text x="'+n+'" y="-.35">'+n+'</text>'
    if(n<=9)ticks+='<text x="-.48" y="'+n+'" dy=".32em">'+n+'</text>'
  }
  return '<g aria-hidden="true"><defs><pattern id="squares-'+id+'" patternUnits="userSpaceOnUse" width="1" height="1"><path d="M0 1V0H1" fill="none" stroke="#465780" stroke-width=".027" opacity=".62"/><circle cx="0" cy="0" r=".045" fill="#485781"/></pattern></defs>'+
    '<rect width="12" height="9" fill="#fffef8" stroke="#acb6d1" stroke-width=".025"/>'+
    (target?targetRect+' fill="#dde7ff"/>':'')+group+
    '<rect width="12" height="9" fill="url(#squares-'+id+')"/>'+
    (target?targetRect+' fill="none" stroke="'+blue+'" stroke-width=".052" stroke-dasharray=".16 .13"/>':'')+
    ticks+(hints?task().cuts.map(([a,b])=>line(a,b,'#9d1f25')+dot(a)+dot(b)).join(''):'')+'</g>'
}
function draw(){
  const p=page()
  const opts={selected:p.mode==='move'?p.selected:-1,hints:hint}
  let figs=pieces,overlay=''
  if(flight){
    overlay='<g opacity=".64">'+polygon(pieces[p.selected].map(([x,y])=>[x+flight.dx,y+flight.dy]),p.selected,true,true)+'</g>'
  } else if(drag?.kind==='move'){
    const action={kind:'move',id:p.selected,dx:cursor[0]-drag.at[0],dy:cursor[1]-drag.at[1]}
    try{figs=G.apply(pieces,action).pieces}
    catch{figs=[...pieces];figs[p.selected]=pieces[p.selected].map(([x,y])=>[x+action.dx,y+action.dy]);opts.invalid=true}
    if(action.dx||action.dy)message(opts.invalid?'Move clear of the other pieces and edges.':G.describe(action),opts.invalid)
  } else if(first||aim){
    if(first)overlay=line(first,cursor)+dot(first)
    overlay+=dot(cursor,.15)
  }
  board.innerHTML=picture(figs,opts)+overlay
}
function render(){
  const p=page()
  const win=complete()
  $('task').value=book.index
  $('undo').disabled=!p.actions.length&&!previous
  const last=p.actions.at(-1)
  $('undo').title=last?'Undo '+G.describe(last):previous?'Undo reset':'Undo'
  $('undo').setAttribute('aria-label',$('undo').title)
  $('cut').setAttribute('aria-pressed',p.mode==='cut')
  $('move').setAttribute('aria-pressed',p.mode==='move')
  $('hint').setAttribute('aria-pressed',hint)
  $('turn').disabled=pieces.length===1
  $('arrows').hidden=p.mode!=='move'
  $('pieces').innerHTML=pieces.map((poly,i)=>'<button data-piece="'+i+'" aria-pressed="'+(p.selected===i&&p.mode==='move')+'" style="--fill:'+color(i)+'"><span>'+G.label(i)+'</span>'+(pieces.length>1?' '+areaText(G.area(poly)):'')+'</button>').join('')
  $('result').textContent=win?'Rectangle complete · '+task().box[2]+' × '+task().box[3]+' = '+G.total(pieces).toFixed(0)+' square units':
    pieces.length>1?pieces.length+' pieces · Area preserved':'One grid square is one square unit.'
  $('result').classList.toggle('win',win)
  $('summary').textContent='My steps ('+p.actions.length+')'
  $('steps').innerHTML=p.actions.map(a=>'<li>'+G.describe(a)+'</li>').join('')
  if(!p.actions.length)$('steps').innerHTML='<li>Cut the shape to record your first step.</li>'
  $('guess').value=p.guess
  $('note').value=p.note
  $('reply').textContent=''
  draw()
  guidance()
}
function openPage(){
  pieces=G.replay(page())
  cursor=task().shape[0]
  flight=first=drag=null
  aim=hint=false
  render()
}
function action(step){
  flight=null
  try{
    const result=G.apply(pieces,step)
    page().actions.push(step)
    pieces=result.pieces
    page().selected=result.selected
    page().mode='move'
    first=null
    aim=hint=false
    render()
    save()
  }catch(e){draw();message(e.message,true)}
}
function setMode(mode){
  flight=first=drag=null
  aim=false
  hint=false
  page().mode=mode
  render()
  save()
}
$('cut').onclick=()=>setMode('cut')
$('move').onclick=()=>setMode('move')
$('turn').onclick=()=>action({kind:'turn',id:page().selected})
$('hint').onclick=()=>{hint=!hint;render()}
$('pieces').onclick=e=>{
  const button=e.target.closest('[data-piece]')
  if(!button)return
  page().selected=+button.dataset.piece
  setMode('move')
  board.focus({preventScroll:true})
}
const move=(dx,dy)=>action({kind:'move',id:page().selected,dx,dy})
function arrow(dx,dy){
  const step={kind:'move',id:page().selected,dx:dx+(flight?.dx||0),dy:dy+(flight?.dy||0)}
  if(!step.dx&&!step.dy){flight=null;draw();guidance();return}
  try{G.apply(pieces,step)}
  catch(e){
    if(e.message.includes('overlap')){
      flight=step
      draw()
      return message('Overlap. Keep moving or select Move to cancel.',true)
    }
    return message(e.message,true)
  }
  action(step)
}
$('arrows').onclick=e=>{
  if(e.target.matches('button'))arrow(+(e.target.dataset.dx||0),+(e.target.dataset.dy||0))
}
function chooseShape(index){
  book.index=index
  previous=null
  openPage()
  save()
}
function showBoard(){
  window.scrollTo(0,0)
  board.focus({preventScroll:true})
}
function followLesson(){
  const index=G.tasks.findIndex(t=>'#'+t.name.toLowerCase()===location.hash)
  if(index>=0)chooseShape(index)
  if(index>=0||location.hash==='#workspace')showBoard()
}
window.addEventListener('hashchange',followLesson)
$('lessons').addEventListener('click',e=>{
  const link=e.target.closest('a.start,a.back')
  if(link&&link.hash===location.hash)showBoard()
})
$('task').onchange=e=>{
  chooseShape(+e.target.value)
  history.replaceState(null,'','#'+task().name.toLowerCase())
}
$('reset').onclick=()=>{
  if(!page().actions.length&&!page().guess&&!page().note)return
  previous=page()
  book.pages[book.index]=fresh(book.index)
  openPage()
  save()
}
$('undo').onclick=()=>{
  if(page().actions.length){
    const step=page().actions.pop()
    page().mode=step.kind==='cut'?'cut':'move'
    page().selected=step.id??0
  }else if(previous){
    book.pages[book.index]=previous
    previous=null
  }else return
  openPage()
  save()
}
function point(e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse())
  return [p.x,p.y]
}
const snap=e=>bounds(point(e).map(Math.round))
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]
function endCut(){
  if(!first){first=cursor;draw();guidance();return}
  const a=first
  first=null
  if(same(a,cursor)){draw();guidance();return}
  action({kind:'cut',a,b:cursor})
}
board.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return
  e.preventDefault()
  flight=null
  board.focus({preventScroll:true})
  aim=false
  cursor=snap(e)
  if(page().mode==='cut'){
    drag={kind:'cut',at:cursor,waiting:!!first}
    if(!first)first=cursor
  }else{
    const i=pieces.findIndex(poly=>G.hit(poly,point(e)))
    if(i<0)return message('Start on a colored piece, then drag it.',true)
    page().selected=i
    drag={kind:'move',at:cursor}
    render()
  }
  board.setPointerCapture(e.pointerId)
  draw()
}
board.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  cursor=snap(e)
  draw()
}
board.onpointerup=e=>{
  if(!drag||!e.isPrimary)return
  const start=drag
  drag=null
  cursor=snap(e)
  if(start.kind==='cut'){
    if(!start.waiting&&same(start.at,cursor)){draw();guidance();return}
    endCut()
  }else if(!same(start.at,cursor))move(cursor[0]-start.at[0],cursor[1]-start.at[1])
  else {render();save()}
}
board.onpointercancel=()=>{drag=first=null;draw();guidance()}
const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
board.onkeydown=e=>{
  if(e.key==='Escape'){flight=first=null;aim=false;draw();guidance();return}
  if(directions[e.key]){
    e.preventDefault()
    const [x,y]=directions[e.key]
    if(page().mode==='move')return arrow(x,y)
    cursor=bounds([cursor[0]+x,cursor[1]+y])
    aim=true
    draw()
    message('Grid point '+G.position(cursor)+' · Enter to '+(first?'finish':'start')+' the cut.')
  }else if(e.key==='Enter'&&page().mode==='cut'){e.preventDefault();endCut()}
}
board.onfocus=()=>{if(page().mode==='cut'){aim=true;draw()}}
board.onblur=()=>{aim=false;draw()}
document.onkeydown=e=>{
  if(!$('menu').open&&!e.target.matches('input,textarea')&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('undo').click()}
}
$('note').oninput=e=>{page().note=e.target.value;save()}
$('guess').oninput=e=>{page().guess=e.target.value;$('reply').textContent='';save()}
$('answer').onsubmit=e=>{
  e.preventDefault()
  const guess=Number(page().guess)
  const expected=G.area(task().shape)
  $('reply').textContent=!page().guess.trim()||!Number.isFinite(guess)?'Enter the area in square units.':
    guess===expected?(complete()?'Correct! The same pieces fill the rectangle.':'Correct! Can you show it with the pieces?'):
    (guess<expected?'Too small. ':'Too large. ')+'Count the columns and rows in the dashed rectangle.'
}
function menu(printing){
  $('heading').textContent=printing?'Worksheet':'Files'
  $('worksheets').hidden=!printing
  $('options').hidden=printing
  $('sheetName').textContent=task().name
  $('menu').showModal()
}
$('files').onclick=()=>menu(false)
$('print').onclick=()=>menu(true)
$('close').onclick=()=>$('menu').close()
$('transfer').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(page(),null,2)],{type:'application/json'}))
  a.download=task().name.toLowerCase()+'.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  $('menu').close()
}
function importProject(data){
  if(!Number.isInteger(data.task)||!['cut','move'].includes(data.mode)||!Number.isInteger(data.selected)||
      typeof data.note!=='string'||typeof data.guess!=='string'||!G.replay(data)[data.selected])throw Error('Open a valid Area Studio project.')
  const old=book.pages[data.task]
  if((old.actions.length||old.note||old.guess)&&!confirm('Replace the saved '+G.tasks[data.task].name.toLowerCase()+'? Cancel to download it first.'))return
  previous=null
  book.index=data.task
  book.pages[book.index]=data
  history.replaceState(null,'','#'+task().name.toLowerCase())
  $('error').hidden=true
  openPage()
  save()
}
function importError(){ $('error').textContent='Choose an Area Studio JSON file with valid cuts and moves.';$('error').hidden=false }
$('sample').onclick=$('example').onclick=async()=>{
  $('menu').close()
  try{
    const data=await(await fetch('sample.json')).json()
    importProject(data)
    if(page()===data)showBoard()
  }catch{importError();$('error').scrollIntoView()}
}
$('restore').onclick=()=>{$('menu').close();$('load').click()}
$('load').onchange=async e=>{
  const [file]=e.target.files
  if(!file)return
  e.target.value=''
  try{importProject(JSON.parse(await file.text()))}catch{importError()}
}
function sheet(kind){
  const t=task(),[,,w,h]=t.box
  const figure=(figs,options)=>'<svg viewBox="-1 -1 13.75 10.75" xmlns="http://www.w3.org/2000/svg">'+picture(figs,options)+'</svg>'
  const title={question:'Question',solution:'Worked solution',student:'My work'}[kind]
  let html='<h2>'+t.name+' · '+title+'</h2><p>Area Studio　 /　Each grid square measures one square unit.</p>'
  if(kind==='question'){
    html+='<p>Name ______________________________　　 Date ______________</p>'+
     '<h3>Make a rectangle</h3><p>Draw a cut or several cuts. Move or turn every piece to fill the dashed outline. Show where the pieces go. Find the original area and explain why it stays the same.</p>'+
     figure([t.shape],{id:'paper'})+'<h3>Area __________ square units</h3><p>Explain your reasoning.</p><div class="ruled"></div>'
  }else if(kind==='solution'){
    html+='<div class="pair">'+figure([t.shape],{id:'initial',hints:true})+figure(G.solution(t),{id:'final'})+'</div>'+
     '<ol>'+t.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><h3>'+w+' × '+h+' = '+w*h+' square units</h3><p>'+t.why+'</p>'+
     '<p>The pieces cover the entire rectangle. Every part appears once, with no overlap or gap. The original shape has the same area.</p>'
  }else{
    html+=figure(pieces,{id:'student'})+'<h3>Construction</h3><ol>'+$('steps').innerHTML+'</ol><p id="written"></p>'
  }
  $('paper').innerHTML=html
  if(kind==='student')$('written').textContent='My answer: '+(page().guess||'________')+' square units\n'+page().note
}
for(const kind of ['question','solution','student'])$(kind).onclick=()=>{
  $('menu').close()
  sheet(kind)
  window.print()
}
try{
  const stored=localStorage.getItem(key)
  if(stored)book=JSON.parse(stored)
}catch{importError()}
openPage()
if(location.hash)followLesson()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')
