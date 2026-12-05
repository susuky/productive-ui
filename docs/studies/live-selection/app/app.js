const storageKey = "productive-ui-live-selection-17";
const seed = [
  {id:"edition-07",title:"Edition 07 packing",owner:"Nora Lin",status:"Review",notes:"Check the print count against the packing slip. Keep the first signed copy for the studio archive."},
  {id:"kiln-labels",title:"Kiln collection labels",owner:"Sam Vale",status:"Ready",notes:"The blue shelf holds this week's bisque pieces. Match each collection label to the maker's initials before wrapping."},
  {id:"poster-proofs",title:"Community poster proofs",owner:"Ellis Park",status:"Blocked",notes:"Awaiting the venue opening time. Keep the large-print version with the original proofs."}
];
let state;
try { state = JSON.parse(localStorage.getItem(storageKey)); } catch { state = null; }
state ||= {records:seed,drafts:{},selected:seed[0].id,search:""};
const form=document.querySelector("#handoff-form");
const search=document.querySelector("#search");
const list=document.querySelector("#record-list");
const saveStatus=document.querySelector("#save-status");
const persist=()=>localStorage.setItem(storageKey,JSON.stringify(state));
const selected=()=>state.records.find(record=>record.id===state.selected);
const current=()=>state.drafts[state.selected] || selected();
function renderList(){
  const term=state.search.trim().toLocaleLowerCase();
  const records=state.records.filter(record=>[record.title,record.owner,record.status].join(" ").toLocaleLowerCase().includes(term));
  document.querySelector("#record-count").textContent=records.length+" shown";
  list.replaceChildren();
  for(const record of records){
    const b=document.createElement("button");
    b.type="button";b.className="record";b.dataset.recordId=record.id;
    b.setAttribute("aria-pressed",String(record.id===state.selected));
    const title=document.createElement("span");title.className="record-title";title.textContent=record.title;
    const meta=document.createElement("span");meta.className="record-meta";
    const owner=document.createElement("span");owner.textContent=record.owner;
    const status=document.createElement("span");status.textContent=record.status;
    meta.append(owner,status);b.append(title,meta);list.append(b);
    b.addEventListener("click",()=>{state.selected=record.id;persist();renderEditor();renderList();});
  }
  if(!records.length){const p=document.createElement("p");p.textContent="No matching handoffs.";list.append(p);}
}
function renderEditor(){
  const record=current();
  for(const name of ["title","owner","status","notes"]) form.elements.namedItem(name).value=record[name];
  document.querySelector("#editor-title").textContent=selected().title;
  document.querySelector("#status-badge").textContent=record.status;
  saveStatus.textContent=state.drafts[state.selected]?"Draft restored on this device":"Saved on this device";
}
form.addEventListener("input",()=>{
  state.drafts[state.selected]={...current(),...Object.fromEntries(new FormData(form))};
  persist();saveStatus.textContent="Draft saved on this device";
});
form.addEventListener("submit",event=>{
  event.preventDefault();
  const record={...selected(),...Object.fromEntries(new FormData(form))};
  state.records=state.records.map(item=>item.id===record.id?record:item);
  delete state.drafts[record.id];persist();renderEditor();renderList();
});
search.value=state.search;
search.addEventListener("input",()=>{state.search=search.value;persist();renderList();});
renderList();renderEditor();
