"use strict";
const icons={
  folder:'M3 18V5a1 1 0 0 1 1-1h5l2 3h8a1 1 0 0 1 1 1v3M3 18l3-7h16l-3 8H4a1 1 0 0 1-1-1Z',
  save:'M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 3v6h9V3M7 21v-7h10v7',
  plus:'M4 12h16m-8-8v16',
  down:'M3 15v4a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4M12 3v12m-5-5 5 5 5-5',
  up:'M3 15v4a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4M12 15V3m-5 5 5-5 5 5',
  pen:'m4 16 13-13a1 1 0 0 1 1.5 0L21 5.5a1 1 0 0 1 0 1.5L8 20l-5 1ZM14 6l4 4',
  undo:'M4 10h10a5 5 0 0 1 0 10H9M9 5l-5 5 5 5',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9.5 9a2.6 2.6 0 1 1 4 2.2c-1.4.9-1.5 1.5-1.5 2.4m0 3v.1',
  close:'M6 6l12 12M6 18 18 6',
  chart:'M3 3v18h18M6 17 20 4M7 9a.8.8 0 1 1 1 0ZM16 15a.8.8 0 1 1 1 0Z',
  res:'M2 12h20m-17 0V5m7 7v6m7-6V7M4 5a1 1 0 1 1 2 0 1 1 0 1 1-2 0M11 18a1 1 0 1 1 2 0 1 1 0 1 1-2 0M18 7a1 1 0 1 1 2 0 1 1 0 1 1-2 0',
  restore:'M4 5v6h6M4 11a8 8 0 1 1 2 7'
};
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
all("[data-icon]").forEach(el=>el.outerHTML=icon(el.dataset.icon));
const storageKey="calibration:"+new URL(".",location.href).pathname;
let state,fit,noticeTimer;
function notice(message,error=false){
  const host=$("#notice");
  clearTimeout(noticeTimer);
  host.querySelector("span").textContent=message;
  host.classList.toggle("error",error);
  host.hidden=false;
  if(!error)noticeTimer=setTimeout(()=>host.hidden=true,2800);
}
$("#notice button").onclick=()=>$("#notice").hidden=true;
function persist(){
  const status=$("#local");
  try{
    localStorage.setItem(storageKey,JSON.stringify(state));
    status.textContent="已存於本機";
    status.classList.remove("warn");
  }catch{
    status.textContent="請儲存工作檔";
    status.classList.add("warn");
    notice("本機儲存空間不足或停用，請儲存工作檔。",true);
  }
}
function unpack(data){
  if(!data||typeof data.name!=="string"||!data.name.trim())throw Error("請選擇校正曲線工作檔");
  const next=empty(data.name);
  next.standards=validate(data.standards,"standards");
  next.unknowns=validate(data.unknowns,"unknowns");
  next.showUnknown=data.showUnknown!==false;
  for(const stack of ["past","future"]){
    next[stack]=(data[stack]||[]).filter(op=>{
      if(op.field==="name")return typeof op.before==="string"&&typeof op.after==="string";
      if(!Object.hasOwn(schemas,op.kind)||!Number.isInteger(op.index)||!next[op.kind][op.index]) return false;
      if(op.field==="included")return op.kind==="standards"&&typeof op.before==="boolean"&&typeof op.after==="boolean";
      return op.field==="response"&&numberOf(op.before)!=null&&numberOf(op.after)!=null;
    });
  }
  return next;
}
function saveAs(extension,content,type){
  const blob=new Blob([content],{type:type+";charset=utf-8"});
  const a=document.createElement("a");
  a.download=state.name.replace(/[\\/:*?"<>|]/g,"_")+"-"+extension;
  a.href=URL.createObjectURL(blob);
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function saveWork(){
  const work={...state,analysis:{model:"OLS",concentrationUnit:"mg/L",responseUnit:"AU",slope:fit.slope??null,intercept:fit.intercept??null,r2:fit.r2??null,residuals:fit.residuals,concentrations:fit.results}};
  saveAs("工作檔.json",JSON.stringify(work,null,2),"application/json");
  notice("已下載工作檔");
}
function apply(op,value){
  if(op.field==="name")state.name=value;
  else state[op.kind][op.index][op.field]=value;
}
function change(kind,index,field,after){
  const before=field==="name"?state.name:state[kind][index][field];
  if(before===after)return;
  const op={kind,index:+index,field,before,after};
  apply(op,after);
  state.past.push(op);
  state.future.length=0;
  update();
}
function travel(undo){
  const from=undo?state.past:state.future,to=undo?state.future:state.past;
  if(!from.length)return;
  const op=from.pop();
  apply(op,undo?op.before:op.after);to.push(op);
  update();
}
function opText(op){
  if(!op)return "";
  if(op.field==="name")return "重新命名";
  return (op.field==="response"?"修正響應值":op.after?"納入":"排除")+" · "+state[op.kind][op.index].id;
}
function table(kind){
  const std=kind==="standards",root=$("#"+kind),rows=state[kind];
  root.querySelector(".empty").hidden=rows.length!==0;
  root.classList.toggle("unfilled",!rows.length);
  root.querySelector(".scroll").scrollTop=0;
  root.querySelector("tbody").innerHTML=rows.map((r,i)=>{
    const id=safe(r.id),name=safe(r.label),label=names[kind]+" "+id+" "+name;
    const check=std?'<td class="include"><label><input type="checkbox" aria-label="納入'+label+'"></label></td>':"";
    const measured='<td class="num measured"><button class="restore" hidden aria-label="還原'+label+'原始響應值">'+icon("restore")+'</button><input class="reading" type="text" inputmode="decimal" aria-label="'+label+' 響應值 (AU)" autocomplete="off" spellcheck="false"></td>';
    return '<tr data-kind="'+kind+'" data-index="'+i+'">'+check+'<td class="id">'+id+'</td><td class="label">'+(std?'<span class="mobileid">'+id+'</span>':"")+name+'</td>'+
      (std?'<td class="num">'+safe(r.concentration)+'</td>':"")+measured+'<td class="num '+(std?"errorValue":"resultValue")+'"></td></tr>';
  }).join("");
}
function refreshRows(kind){
  const std=kind==="standards";
  const rows=$("#"+kind+" tbody").rows;
  state[kind].forEach((row,i)=>{
    const tr=rows[i],input=tr.querySelector(".reading"),restore=tr.querySelector(".restore"),cell=tr.lastElementChild;
    if(input.value!==row.response) input.value=row.response;
    input.title=row.response+" AU · 點選修正";
    const modified=row.response!==row.original;
    input.classList.toggle("modified",modified);
    restore.hidden=!modified;
    restore.title="還原原始響應值 "+row.original+" AU";
    if(std){
      const e=fit.residuals[i];
      const checkbox=tr.querySelector("[type=checkbox]");
      checkbox.checked=row.included;
      checkbox.title=(row.included?"排除 ":"納入 ")+row.id;
      tr.classList.toggle("excluded",!row.included);
      cell.classList.toggle("peak",i===fit.peak);
      cell.textContent=(e>0?"+":"")+display(e);
      cell.title=!row.included?"已排除":e==null?fit.message:(i===fit.peak?"絕對殘差最大 · ":"")+fmt(e,14)+" AU";
    } else {
      const x=fit.results[i];
      const outside=x!=null&&(x<fit.low-1e-12*Math.max(1,Math.abs(fit.low))||x>fit.high+1e-12*Math.max(1,Math.abs(fit.high)));
      cell.innerHTML=(outside?'<span class="outside">外推</span>':"")+display(x);
      cell.title=x==null?fit.message:fmt(x,14)+" mg/L"+(outside?" · 超出標準品濃度範圍":"");
    }
  });
}
function update(rebuild=false){
  unselect();
  fit=fitData(state);
  if(rebuild){table("standards");table("unknowns")}
  $("#name").textContent=state.name;
  document.title=state.name+" · 校正曲線工作台";
  $("#standardCount").textContent=fit.count+" / "+state.standards.length+" 納入";
  $("#unknownCount").textContent=state.unknowns.length;
  $("#undo").disabled=!state.past.length;
  $("#redo").disabled=!state.future.length;
  $("#undo").title="復原 "+opText(state.past.at(-1))+" (Ctrl+Z)";
  $("#redo").title="重做 "+opText(state.future.at(-1))+" (Ctrl+Shift+Z)";
  $("#showUnknown").setAttribute("aria-pressed",state.showUnknown);
  $("#showUnknown").disabled=!state.unknowns.length;
  const equation=$("#equation"),rsq=$("#rsq");
  function formula(digits){
    return "y = "+fmt(fit.slope,digits)+"x "+(fit.intercept<0?"−":"+")+" "+fmt(Math.abs(fit.intercept),digits);
  }
  equation.textContent=fit.line?formula(7):state.standards.length?fit.message:"—";
  equation.className=!fit.line&&state.standards.length?"invalid":equation.textContent.length>25?"long":"";
  equation.title=fit.line?formula(15)+" · x 為濃度 (mg/L)，y 為響應值 (AU)":fit.message;
  rsq.textContent=fit.r2==null?"—":fit.r2.toFixed(6);
  rsq.title=fit.r2==null?fit.message:fmt(fit.r2,15);
  const largest=$("#largest");
  largest.textContent=!fit.line?"":fit.message||(fit.peak<0?"殘差皆為 0":"最大絕對殘差");
  if(fit.peak>=0&&!fit.message){
    const note=document.createElement("b");
    note.textContent=state.standards[fit.peak].id+" · "+display(fit.max)+" AU";
    largest.append(note);
  }
  refreshRows("standards");refreshRows("unknowns");
  $('[data-export="standards"]').disabled=!state.standards.length;
  const result=$('[data-export="unknowns"]');
  result.disabled=!state.unknowns.length||!!fit.message;
  result.title=!state.unknowns.length?"請先匯入未知樣本":fit.message||"下載未知樣本濃度 CSV";
  chart(state,fit);
  persist();
}
function toggle(index){
  change("standards",index,"included",!state.standards[index].included);
}
function commit(input){
  const {kind,index}=input.closest("tr").dataset;
  const text=input.value.trim();
  if(numberOf(text)==null){
    input.value=state[kind][index].response;
    notice("響應值需填入有效數字，已還原原值。",true);
    return;
  }
  input.value=text;
  if(text!==state[kind][index].response)$("#notice").hidden=true;
  change(kind,index,"response",text);
}
window.addEventListener("pagehide",()=>{
  if(document.activeElement?.matches(".reading"))commit(document.activeElement);
});
const main=$("main");
main.addEventListener("change",e=>{
  if(e.target.matches("[type=checkbox]"))toggle(e.target.closest("tr").dataset.index);
});
main.addEventListener("focusout",e=>{
  if(e.target.matches(".reading"))commit(e.target);
  if(e.target.matches(".point"))unselect();
});
main.addEventListener("focusin",e=>{
  if(e.target.matches(".reading"))e.target.select();
  if(e.target.matches(".point"))selectPoint(e.target,state,fit,true);
});
main.addEventListener("pointerover",e=>{
  const el=e.target.closest("[data-kind]");
  if(el&&(!e.relatedTarget||!el.contains(e.relatedTarget))) selectPoint(el,state,fit,el.matches(".point"));
});
main.addEventListener("pointerout",e=>{
  const el=e.target.closest("[data-kind]");
  if(el&&(!e.relatedTarget||!el.contains(e.relatedTarget)))unselect();
});
main.addEventListener("click",e=>{
  const point=e.target.closest(".point.standard");
  if(point)toggle(point.dataset.index);
  if(e.target.closest(".restore")){
    const {kind,index}=e.target.closest("tr").dataset;
    change(kind,index,"response",state[kind][index].original);
  }
});
document.addEventListener("keydown",e=>{
  if($("dialog[open]"))return;
  const key=e.key.toLowerCase();
  const input=e.target.matches(".reading");
  if(input&&(key==="escape"||key==="enter")){
    e.preventDefault();
    const {kind,index}=e.target.closest("tr").dataset;
    if(key==="escape")e.target.value=state[kind][index].response;
    e.target.blur();return;
  }
  if(e.target.matches(".point.standard")&&(key==="enter"||key===" ")){
    e.preventDefault();
    const {index}=e.target.dataset,container=e.target.closest(".plot").id;
    toggle(index);
    ($("#"+container+' .standard[data-index="'+index+'"]')||$('#fit .standard[data-index="'+index+'"]'))?.focus({preventScroll:true});
  }
  if(e.metaKey||e.ctrlKey){
    if(key==="s"){
      e.preventDefault();if(input)e.target.blur();saveWork();
    }else if(key==="z"||key==="y"){
      if(input){const {kind,index}=e.target.closest("tr").dataset;if(e.target.value!==state[kind][index].response)return}
      e.preventDefault();travel(key==="z"&&!e.shiftKey);
    }
  }
});
$("#undo").onclick=()=>travel(true);
$("#redo").onclick=()=>travel(false);
$("#showUnknown").onclick=()=>{state.showUnknown=!state.showUnknown;update()};
$("#save").onclick=saveWork;
$("#help").onclick=()=>$("#guide").showModal();
const action=$("#action"),titleInput=$("#workName");
function dialogNew(isNew){
  action.querySelector("h2").textContent=isNew?"新增分析":"重新命名";
  titleInput.value=isNew?"未命名分析":state.name;
  $("#demo").hidden=$("#newInfo").hidden=!isNew;
  action.querySelector(".primary").textContent=isNew?"建立空白分析":"確定";
  action.showModal();titleInput.select();
}
$("#new").onclick=()=>dialogNew(true);
$("#rename").onclick=()=>dialogNew(false);
$("#demo").onclick=()=>{state=example();action.close();update(true)};
all(".dismiss").forEach(el=>el.onclick=()=>el.closest("dialog").close());
action.querySelector("form").onsubmit=e=>{
  e.preventDefault();
  const name=titleInput.value.trim();
  if(!name){titleInput.focus();return}
  if($("#demo").hidden)change("",0,"name",name);
  else {state=empty(name);update(true)}
  action.close();$("#notice").hidden=true;
};
async function loadFile(file,kind){
  if(!file)return;
  try{
    const text=new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
    if(kind==="work"){
      state=unpack(JSON.parse(text));
      update(true);
      notice("已開啟工作檔 · "+state.name);
    }else{
      const rows=readCSV(text,kind);
      state[kind]=rows;
      state.past=state.past.filter(op=>op.kind!==kind);
      state.future=[];
      table(kind);update();
      notice("已匯入 "+rows.length+" 筆"+names[kind]);
    }
  }catch(error){
    notice("匯入失敗 · "+(error instanceof SyntaxError?"請選擇有效的 JSON 工作檔":error instanceof TypeError?"請檢查檔案格式及 UTF-8 編碼":error.message),true);
  }
}
$("#open").onclick=()=>$("#workFile").click();
for(const kind of ["standards","unknowns","work"]){
  const file=$("#"+kind+"File");
  file.onchange=()=>{loadFile(file.files[0],kind);file.value=""};
  if(kind==="work")continue;
  const article=$("#"+kind);
  article.ondragover=e=>{e.preventDefault();article.classList.add("dragover")};
  article.ondragleave=e=>{if(!article.contains(e.relatedTarget))article.classList.remove("dragover")};
  article.ondrop=e=>{e.preventDefault();article.classList.remove("dragover");loadFile(e.dataTransfer.files[0],kind)};
  all('[data-import="'+kind+'"]').forEach(btn=>btn.onclick=()=>file.click());
  $('[data-export="'+kind+'"]').onclick=()=>{
    saveAs(kind==="standards"?"standards.csv":"results.csv",toCSV(state[kind],kind,fit),"text/csv");
    notice(kind==="standards"?"已匯出標準品 CSV":"已匯出未知樣本濃度 CSV");
  };
}
try{
  const prior=localStorage.getItem(storageKey);
  state=prior?unpack(JSON.parse(prior)):example();
}catch{state=example()}
update(true);
const watch=new ResizeObserver(()=>{unselect();chart(state,fit)});
watch.observe($("#fit"));watch.observe($("#residual"));