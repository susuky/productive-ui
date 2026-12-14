"use strict";
const $ = id => document.getElementById(id);
const symbols = {
  folder:'<path d="M3 18V6q0-2 2-2h5l2 3h7q2 0 2 2v2H7l-3 9q-1 0-1-2Zm1 2h15l3-9"/>',
  play:'<path fill="currentColor" stroke="none" d="M5 3q0-1 1.4-.5l15 8.5q1.5 1 0 2l-15 8.5Q5 22 5 21Z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4"/>',
  grid:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M10 9v11"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  up:'<path d="m6 15 6-6 6 6"/>',
  undo:'<path d="M4 10h10a6 6 0 0 1 0 12H8M9 5l-5 5 5 5" transform="translate(0 -2)"/>',
  sheet:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1" stroke-width="2.2"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  target:'<circle cx="12" cy="12" r="7.5"/><path d="M2 12h5m10 0h5M12 2v5m0 10v5"/><circle fill="currentColor" cx="12" cy="12" r="1"/>',
  check:'<path d="m4 13 5 5L20 6" stroke-width="2.4"/>',
  save:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  edit:'<path d="m4 15-1 6 6-1L21 8q1-1-1-3l-1-1q-2-2-3-1ZM14 5l5 5M4 15l5 5"/>',
  set:'<path d="M3 12h13m-6-6 6 6-6 6m11-13v14"/>',
  note:'<path d="M3 6a2 2 0 0 1 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2ZM8 9h8M8 13h6"/>',
  LX:'<circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.2 2.2m11.6 11.6L20 20M4 20l2.2-2.2M17.8 6.2 20 4"/>',
  SND:'<path d="M2 10v4M7 6v12M12 2v20M17 8v8M22 10v4" stroke-width="2.4"/>',
  FLY:'<path d="M7 21V3M2 8l5-5 5 5m5-5v18m-5-5 5 5 5-5"/>'
};
function icon(name) {
  return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ (symbols[name] || '') +'</svg>';
}
document.querySelectorAll('i[data-icon]').forEach(n => n.outerHTML = icon(n.dataset.icon));
const sketches = {
  LX:`<defs><linearGradient id="beam" x1="1" y1="0" x2=".25" y2=".75">
    <stop stop-color="currentColor" stop-opacity=".46"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/>
    </linearGradient></defs>
    <path fill="url(#beam)" stroke="none" d="M128 45 10 80l55 91 91-91Z"/>
    <path opacity=".28" d="M131 49 28 93m110-34L30 118m114-50-93 68m99-63-66 61"/>
    <g transform="translate(139 61) rotate(-32)">
      <path d="M36-46v29q0 11 14 11h7M30-73h12v26H30z"/>
      <rect x="5" y="-24" width="72" height="48" rx="8" fill="#282824"/>
      <path d="M77-16h8v32h-8M8-20h61M8 20h61M64-19v38M71-14v28M5-30h-6v60h6Z"/>
      <path d="M-1-20-26-34l14 23-1 23-13 22 25-14M-1-16h-8v32h8" fill="#39352b"/>
      <path d="M16-14v28m5-28v28m5-28v28M36-48v43q0 5 6 5h10" stroke-width="3"/>
      <circle cx="52" r="5" fill="#39352b"/><path d="M86 0q25 0 25-30v-60"/>
    </g>`,
  SND:`<g transform="translate(122 12) skewY(-8)">
    <path fill="#202932" d="M0 0h58v106H0ZM58 0l24 14v106l-24-14zm0 106H0l24 14h58"/>
    <circle cx="29" cy="72" r="23"/><circle cx="29" cy="72" r="18"/><circle cx="29" cy="72" r="7"/>
    <circle cx="29" cy="20" r="12"/><circle cx="29" cy="20" r="5"/><path d="M9 40h40"/>
    <path d="M65 10v92m5-88v90m5-85v88" opacity=".45"/>
    </g><path d="M108 56q-18 20 0 40M94 45q-28 30 0 62" stroke-width="3"/>
    <path d="M77 33q-38 42 0 86M59 21Q8 76 59 132" opacity=".42" stroke-width="2.5"/>`,
  FLY:`<path d="M62 0v81M70 0v81M176 0v81M184 0v81M110 0v37M152 0v37M131 0v12"/>
    <circle cx="131" cy="35" r="21"/><circle cx="131" cy="35" r="15"/><circle cx="131" cy="35" r="4"/>
    <path d="M112 42l12 24h14l12-24M131 66v14M45 81h168v8H45zM55 89v40h148V89M63 94v32m7-32v32m6-32v32m5-32v32m95-32v32m5-32v32m6-32v32m7-32v32"/>
    <path d="M120 99v20m-8-12 8-8 8 8m11-8v20m-8-8 8 8 8-8"/> `
};
function illustration(dep) {
  return '<svg class="art" aria-hidden="true" viewBox="0 0 225 140" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(sketches[dep] || '')+'</svg>';
}


const key = "standby.show:" + location.pathname.replace(/index\.html$/, "");
const small = matchMedia("(max-width: 920px)");
const label = cue => `${cue.department} ${cue.number}`;
const positionOf = id => state.cues.findIndex(cue => cue.id === id);
const pad = n => String(n).padStart(2,"0");
const esc = value => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const tone = cue => Object.hasOwn(sketches,cue.department) ? cue.department : "";
const tag = cue => `<span class="tag ${tone(cue)}">${icon(tone(cue))}${esc(label(cue))}</span>`;
let state, editing, incoming, noticeTimer, page = "desk";
function notice(message){
  clearTimeout(noticeTimer);
  $("notice").textContent = message;
  $("notice").hidden = false;
  noticeTimer = setTimeout(() => $("notice").hidden = true, 2200);
}
function persist(){
  let saved = true;
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch { saved = false; }
  $("saved").classList.toggle("error",!saved);
  $("saved").innerHTML = saved ? `${icon("save")}<span>Saved locally</span>` : "Unsaved";
  $("saved").title = saved ? "Saved locally" : "Download your show to keep changes";
  if (!saved) notice("Local save failed. Download your show.");
}
function useShow(show){
  state = show;
  $("title").textContent = state.show.title;
  document.title = `${state.show.title} · Standby`;
  $("revision").textContent = state.show.revision;
  $("department").replaceChildren(new Option("All depts",""),
    ...[...new Set(state.cues.map(c => c.department))].map(d => new Option(d,d)));
  $("query").value = "";
  switchPage("desk");
  persist();
  render(state.nextCueId);
}
function switchPage(which){
  page = which;
  document.body.classList.toggle("inSheet",which==="sheet");
  $("deskTab").setAttribute("aria-pressed",which==="desk");
  $("sheetTab").setAttribute("aria-pressed",which==="sheet");
  if (which==="sheet" && !$("query").value && !$("department").value) reveal(state.nextCueId);
}
function render(focusId){
  const {cues,calledCueIds,nextCueId,history} = state, i = positionOf(nextCueId), cue = cues[i];
  const total = cues.length, used = calledCueIds.length;
  $("tally").innerHTML = `<b>${used}</b> / ${total} called`;
  $("tallyMobile").textContent = `${used}/${total} called`;
  $("ticks").innerHTML = cues.map(c => `<i class="${calledCueIds.includes(c.id)?"called":c.id===nextCueId?"active":""}"></i>`).join("");
  $("sheetUndo").disabled = $("undo").disabled = history.length===0;
  const recent = history.at(-1);
  $("lastCall").textContent = recent?.type==="call" ? `Called ${label(cues[positionOf(recent.id)])}` : "";
  $("undo").title = history.length ? `Undo ${description(history.at(-1))} (Ctrl+Z)` : "Nothing to undo";
  $("go").disabled = $("find").disabled = !cue;
  $("go").title = cue ? `Call ${label(cue)} (G)` : "End of sheet";
  $("next").className = cue ? tone(cue) : "end";
  if(cue){
    $("next").innerHTML = `
      <div class="banner">
        ${illustration(cue.department)}
        <div class="eyebrow">${icon("play")} Next cue</div>
        <button class="editTop" data-edit="${i}" title="Edit or move ${esc(label(cue))}">${icon("edit")}Edit</button>
        <h2>${esc(label(cue))}</h2>
        <div class="meta">Scene ${esc(cue.scene)} <span>·</span> ${esc(cue.id)} ${calledCueIds.includes(cue.id)?`<em>${icon("check")} Called</em>`:""}</div>
      </div>
      <div class="instructions">
        <div><h3>Trigger</h3><p class="trigger">${esc(cue.trigger)}</p></div>
        <div><h3>Action</h3><p class="action">${esc(cue.action)}</p></div>
        ${cue.note ? `<p class="note">${icon("note")}<span>${esc(cue.note)}</span></p>`:""}
      </div>`;
  }else{
    $("next").innerHTML = `<div>${icon("check")}<h2>End of sheet</h2>
      <p>${used} of ${total} cues called</p><button class="btn" id="choose">Choose another cue</button></div>`;
    $("choose").onclick = () => { switchPage("sheet"); $("query").focus(); };
  }
  const following = cue ? cues.slice(i+1,i+4) : [];
  $("upcoming").innerHTML = following.map((c,offset)=>`
    <button class="preview" data-edit="${i+1+offset}" title="Edit ${esc(label(c))}">
      ${tag(c)}
      <span class="peek"><strong>${esc(c.trigger)}</strong><span>${esc(c.action)}</span></span>
      ${icon("edit")}
    </button>`).join("");
  document.querySelector(".following").hidden = !cue;
  if(cue && !following.length) $("upcoming").innerHTML = '<p>Last cue in the sheet</p>';
  $("desk").classList.toggle("finished",!cue);

  document.querySelector(".sequence").scrollTop = 0;
  renderRows(focusId);
}
function renderRows(focusId){
  const q = $("query").value.trim().toLowerCase(), dep = $("department").value;
  $("clear").hidden = !$("query").value;
  $("filterName").textContent = dep || "All depts";
  $("department").parentElement.classList.toggle("filtered",Boolean(dep));
  const rows = [];
  state.cues.forEach((cue,i) => {
    if(dep && dep!==cue.department) return;
    if(q && ![cue.id,`Scene ${cue.scene}`,label(cue),cue.trigger,cue.action,cue.note].join(" ").toLowerCase().includes(q)) return;
    const current = cue.id===state.nextCueId, called = state.calledCueIds.includes(cue.id);
    const name = esc(label(cue)), id = esc(cue.id);
    rows.push(`<div role="listitem" class="row columns${current?" current":""}${called?" called":""}" data-index="${i}"${current?' aria-current="step"':""}>
      <div class="rowIdentity"><span class="num">${called?`<span class="done" aria-label="Called" title="Called">${icon("check")}</span>`:""}${pad(i+1)}</span>
      <span class="cue">${tag(cue)}<small>${id}</small></span>
      <span class="scene">${esc(cue.scene)}</span></div>
      <div class="rowDetails"><span class="line">${esc(cue.trigger)}</span><span class="what">${esc(cue.action)}</span></div>
      <button class="editRow" data-edit="${i}" aria-label="Edit or move ${name}, ${id}" title="Edit or move ${name}">${icon("edit")}<span>Edit</span></button>
      ${current ? `<span class="now">${icon("play")}Next</span>` :
       `<button class="set" data-set="${i}" aria-label="Set next ${name}, ${id}">Set next</button>`}
    </div>`);
  });
  $("total").textContent = q||dep ? `${rows.length}/${state.cues.length}` : rows.length;
  $("rows").innerHTML = rows.join("") || `<div class="empty"><p>No matching cues</p><button id="reset" class="btn">Clear filters</button></div>`;
  if($("reset")) $("reset").onclick = clearFilters;
  if(focusId) reveal(focusId);
}
function reveal(id){
  const row = $("rows").querySelector(`[data-index="${positionOf(id)}"]`);
  if(row) row.scrollIntoView({block:"nearest"});
}
function clearFilters(){
  $("query").value = $("department").value = "";
  renderRows(state.nextCueId);
}
function filterChanged(){
  renderRows();
  $("rows").scrollTop = 0;
}
function description(record) {
  const c = state.cues[positionOf(record.id)];
  return `${label(c)} ${({call:"call",select:"selection",edit:"edit",move:"move",update:"changes"})[record.type]}`;
}
function commit(record){
  state.history.push(record);
  persist();
  render(record.type==="call" ? state.nextCueId : record.id);
}
function go(){
  const id=state.nextCueId;
  if(id==null) return;
  const wasCalled = state.calledCueIds.includes(id);
  if(!wasCalled) state.calledCueIds.push(id);
  state.nextCueId = state.cues[positionOf(id)+1]?.id ?? null;
  $("notice").hidden=true;
  commit({type:"call",id,wasCalled});
}
function select(index){
  const previous = state.nextCueId, id = state.cues[index].id;
  if(id===previous) return;
  state.nextCueId = id;
  switchPage("desk");
  commit({type:"select",id,previous});
  $("go").focus({preventScroll:true});
}
function move(id,slot){
  const cue = state.cues.splice(positionOf(id),1)[0];
  state.cues.splice(slot,0,cue);
}
function undo(){
  const record = state.history.pop();
  if(!record) return;
  const {type,id} = record;
  if(type==="call"){
    state.nextCueId = id;
    if(!record.wasCalled) state.calledCueIds = state.calledCueIds.filter(c=>c!==id);
  }else if(type==="select") state.nextCueId = record.previous;
  else {
    if(record.changes) Object.assign(state.cues[positionOf(id)],record.changes);
    if(record.index!=null) move(id,record.index);
  }
  persist();
  render(type==="select"?state.nextCueId:id);
  notice(`Undid ${description(record)}`);
}
function edit(index){
  editing = state.cues[index];
  $("editTitle").innerHTML=`Edit <span class="${tone(editing)}">${esc(label(editing))}</span>`;
  $("cueInfo").textContent=`Scene ${editing.scene} · ${editing.id}`;
  for(const field of ["trigger","action","note"]) $(field).value = editing[field];
  const others = state.cues.filter(c => c.id !== editing.id);
  $("position").replaceChildren(...state.cues.map((c,n)=>new Option(
    `${n+1} ${n===index?"· current":others[n]?`· before ${label(others[n])}`:"· last"}`,String(n+1))));
  $("position").selectedIndex = index;
  updateArrows();
  $("editor").showModal();
  $("editor").querySelector(".fields").scrollTop = 0;
}
function updateArrows(){
  $("earlier").disabled = $("position").selectedIndex<=0;
  $("later").disabled = $("position").selectedIndex===state.cues.length-1;
}
function save(event){
  event.preventDefault();
  const index=positionOf(editing.id), slot=$("position").selectedIndex, changes={};
  for(const field of ["trigger","action","note"]){
    if(editing[field]!==$(field).value){
      changes[field] = editing[field];
      editing[field] = $(field).value;
    }
  }
  const edited=Object.keys(changes).length>0, moved=index!==slot;
  $("editor").close();
  if(!edited && !moved) return;
  const record={id:editing.id,type:moved ? (edited?"update":"move"):"edit"};
  if(edited) record.changes=changes;
  if(moved){
    record.index=index;
    move(editing.id,slot);
  }
  commit(record);
  const button = document.querySelector(`[data-edit="${slot}"]`);
  if(button && !small.matches && button.matches(".editTop,.preview")) button.focus({preventScroll:true});
  else if(page==="sheet" || !small.matches) $("rows").querySelector(`[data-edit="${slot}"]`)?.focus({preventScroll:true});
  notice(`${label(editing)} ${moved ? `moved to ${slot+1}`:"saved"}`);
}
function download(format){
  const fields=["id","scene","department","number","trigger","action","note"];
  const quote = v=>`"${String(v??"").replaceAll('"','""')}"`;
  const json=format==="json";
  const data=json ? JSON.stringify(state,null,2) : [fields.join(","),...state.cues.map(c=>fields.map(f=>quote(c[f])).join(","))].join("\r\n")+"\r\n";
  const blob=new Blob([data],{type:json?"application/json":"text/csv;charset=utf-8"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download=`${state.show.title} - ${state.show.revision}.${format}`;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
async function loadFile(event){
  const file = event.target.files[0];
  if(!file) return;
  event.target.value="";
  try{
    incoming=JSON.parse(await file.text());
    if(!incoming?.show?.title || !Array.isArray(incoming.cues) ||
       !Array.isArray(incoming.calledCueIds) || !Array.isArray(incoming.history) ||
       !incoming.cues.every(c=>typeof c?.id==="string" && c.department && c.number!=null) ||
       (incoming.nextCueId!==null && !incoming.cues.some(c=>c.id===incoming.nextCueId))) throw Error();
  }catch{
    notice("Open a show JSON file with its cue sheet and history.");
    return;
  }
  if(state.history.length || state.calledCueIds.length) {
    $("incoming").textContent=`${incoming.show.title} · ${incoming.show.revision} · ${incoming.cues.length} cues`;
    $("replace").returnValue="cancel";
    $("replace").showModal();
  }else useShow(incoming);
}
function toggleMenu(open){
  $("files").hidden=!open;
  $("file").setAttribute("aria-expanded",String(open));
  if(open) $("open").focus();
}
$("file").onclick=()=>toggleMenu($("files").hidden);
$("files").onclick=()=>{toggleMenu(false);$("file").focus();};
$("download").onclick=()=>download("json");
$("csv").onclick=()=>download("csv");
$("open").onclick=()=>$("import").click();
$("import").onchange=loadFile;
$("replace").onclose=()=>{ if($("replace").returnValue==="open") useShow(incoming); };
$("deskTab").onclick=()=>switchPage("desk");
$("sheetTab").onclick=()=>switchPage("sheet");
$("query").oninput=filterChanged;
$("department").onchange=filterChanged;
$("clear").onclick=()=>{ $("query").value=""; filterChanged(); $("query").focus(); };
$("find").onclick=clearFilters;
$("go").onclick=go;
$("sheetUndo").onclick=$("undo").onclick=undo;
$("position").onchange=updateArrows;
$("earlier").onclick=()=>{ $("position").selectedIndex--; updateArrows(); };
$("later").onclick=()=>{ $("position").selectedIndex++; updateArrows(); };
$("correction").onsubmit=save;
document.addEventListener("click",event=>{
  const b=event.target.closest("button");
  if(!event.target.closest(".file")) toggleMenu(false);
  if(b?.hasAttribute("data-dismiss")) $("editor").close();
  else if(b?.hasAttribute("data-edit")) edit(+b.dataset.edit);
  else if(b?.hasAttribute("data-set")) select(+b.dataset.set);
  else if(!b){
    const row=event.target.closest(".row");
    if(row) edit(+row.dataset.index);
  }
});
document.addEventListener("focusin",event=>{ if(!event.target.closest(".file")) toggleMenu(false); });
document.addEventListener("keydown",event=>{
  if(!state || event.isComposing || event.defaultPrevented || document.querySelector("dialog[open]")) return;
  if(!$("files").hidden){
    if(event.key==="Escape"){ toggleMenu(false);$("file").focus(); }
    return;
  }
  if(event.target.matches("input,textarea,select,[contenteditable]")){
    if(event.target===$("query") && event.key==="Escape"){
      event.preventDefault(); $("query").value=""; filterChanged(); $("query").blur();
    }
    return;
  }
  if(small.matches && page==="sheet" && !(event.ctrlKey || event.metaKey)) return;
  if(event.altKey || event.shiftKey) return;
  if(event.ctrlKey || event.metaKey) {
    if(event.key.toLowerCase()==="z"){event.preventDefault();if(!event.repeat) undo();}
  }else if(event.key.toLowerCase()==="g"){
    event.preventDefault();
    if(!event.repeat) go();
  }
});
async function start(){
  const local=localStorage.getItem(key);
  useShow(local?JSON.parse(local):await (await fetch("./show.json")).json());
}
start().catch(()=>notice("Could not load show. Use File to open a show JSON."));

