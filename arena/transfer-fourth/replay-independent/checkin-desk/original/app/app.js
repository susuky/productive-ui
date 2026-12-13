const $=id=>document.getElementById(id),KEY='checkin-desk/v1';
let state=JSON.parse(localStorage.getItem(KEY)||'null')||{format:KEY,event:'',attendees:[],filters:{session:'all',status:'all',query:''},selectedId:null,undo:null};
function store(){localStorage.setItem(KEY,JSON.stringify(state))}
function visible(){const f=state.filters,q=f.query.toLocaleLowerCase();return state.attendees.filter(x=>(f.session==='all'||x.session===f.session)&&(f.status==='all'||(f.status==='done')===x.checkedIn)&&[x.name,x.organization,x.ticket].some(y=>y.toLocaleLowerCase().includes(q)))}
function selected(){return state.attendees.find(x=>x.id===state.selectedId)}
function render(){for(const k of ['session','status','query'])$(k).value=state.filters[k];
$('rows').replaceChildren();for(const x of visible()){const tr=document.createElement('tr');tr.dataset.selected=String(x.id===state.selectedId);
for(const val of [x.name,x.organization,x.session,x.ticket,x.checkedIn?'已報到':'未報到']){const td=document.createElement('td');td.textContent=val;tr.append(td)}
const td=document.createElement('td'),b=document.createElement('button');b.textContent='開啟';b.setAttribute('aria-label','開啟 '+x.name+' '+x.ticket);b.onclick=()=>{state.selectedId=x.id;store();render()};td.append(b);tr.append(td);$('rows').append(tr)}
const x=selected();$('person').textContent=x?x.name:'選擇一位來賓';$('context').textContent=x?[x.organization,x.session,x.ticket].join(' · '):'';$('checked').checked=!!(x&&x.checkedIn);$('notes').value=x?x.notes:'';$('save').disabled=!x;$('undo').disabled=!state.undo;$('summary').textContent=state.event+' · '+visible().length+' 位來賓'}
for(const k of ['session','status','query'])$(k).addEventListener(k==='query'?'input':'change',()=>{state.filters[k]=$(k).value;store();render()});
$('editor').onsubmit=e=>{e.preventDefault();const x=selected();if(!x)return;const next={checkedIn:$('checked').checked,notes:$('notes').value};if(next.checkedIn!==x.checkedIn||next.notes!==x.notes){state.undo={id:x.id,previous:{checkedIn:x.checkedIn,notes:x.notes}};Object.assign(x,next);store()}render()};
$('undo').onclick=()=>{if(!state.undo)return;const x=state.attendees.find(x=>x.id===state.undo.id);if(x)Object.assign(x,state.undo.previous);state.undo=null;store();render()};
function download(name,value,type){const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
$('export').onclick=()=>download('checkin.json',JSON.stringify(state,null,2),'application/json');
$('csv').onclick=()=>{const keys=['id','name','organization','session','ticket','checkedIn','notes'];const quote=x=>'"'+String(x).replaceAll('"','""')+'"';download('attendees.csv',[keys.join(','),...visible().map(x=>keys.map(k=>quote(x[k])).join(','))].join('\r\n'),'text/csv;charset=utf-8')};
$('import').onclick=()=>$('file').click();$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;state=JSON.parse(await f.text());store();render();$('file').value=''};
$('sample').onclick=async()=>{state=await fetch('sample.json').then(r=>r.json());store();render()};render();
