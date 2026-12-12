'use strict';
const $ = id => document.getElementById(id);
const dialog = $('dialog');
const storageKey = 'maple-hall.HALL-17.2027-01-23';
const icon = id => '<svg class="icon" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let original, plan, previous, messageTimer;
const person = id => plan.guests.find(g => g.id === id);
const occupant = place => plan.guests.find(g => g.place === place);
const aisle = place => plan.aislePlaces.includes(place);
const places = () => plan.guests.map(g => g.place);
const waiting = () => plan.guests.filter(g => g.place === null);
const tableFor = place => plan.tables.find(t => t.places.includes(place));
const aisleTag = text => '<span class="aisle"'+(text==='Needs aisle'?' data-required':'')+'>'+icon('aisle')+text+'</span>';
const name = g => '<strong>'+escapeText(g.name)+'</strong><span class="party">'+escapeText(g.party)+'</span>';
const amount = (n,word) => n+' '+word+(n===1?'':'s');

function say(text) {
  clearTimeout(messageTimer);
  $('status').textContent = text;
  messageTimer = setTimeout(() => $('status').textContent = '', 3200);
}

function error(text='') {
  $('error').textContent = text;
  $('error').hidden = !text;
}

function render(focusId) {
  const queue = waiting(), seated = plan.guests.length - queue.length;
  const empty = plan.tables.flatMap(t => t.places).length - seated;
  $('day').dateTime = plan.date;
  $('day').textContent = new Date(plan.date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
  $('count').textContent = queue.length;
  $('totals').innerHTML = icon('chair')+seated+' seated <span></span>'+empty+' empty';
  $('waiting').innerHTML = queue.map(g =>
    '<button class="guest" id="guest-'+g.id+'" data-guest="'+g.id+'" aria-haspopup="dialog">'+
    '<span class="identity">'+name(g)+'</span>'+(g.needsAisle ? aisleTag('Needs aisle'):'')+icon('right')+'</button>'
  ).join('') || '<p>Everyone is seated.</p>';
  $('tables').innerHTML = plan.tables.map(t => {
    const filled = t.places.filter(occupant).length;
    const seats = t.places.map(place => {
      const g = occupant(place);
      return '<button class="seat '+(g?'occupied':'empty')+'" id="place-'+place+'" data-place="'+place+'" aria-haspopup="dialog">'+
        '<span class="location"><b>'+place+'</b>'+(aisle(place)?aisleTag(g?.needsAisle?'Needs aisle':'Aisle'):'')+'</span>'+
        (g?name(g):'<span class="vacant">'+icon('plus')+'Empty</span>')+'</button>';
    });
    return '<article class="table '+t.id+'" aria-labelledby="table-name-'+t.id+'">'+
      '<h3 id="table-name-'+t.id+'"><svg aria-hidden="true" class="picture"><use href="#table-'+t.id+'"/></svg>'+
      escapeText(t.name)+'<span class="capacity" aria-label="'+filled+' of 4 seated">'+filled+' / 4</span></h3>'+seats.join('')+'</article>';
  }).join('');
  $('undo').disabled = !previous;
  $('open').disabled = $('download').disabled = false;
  if (focusId) {
    const target = document.getElementById(focusId);
    target.focus({preventScroll:true});
    if (target.matches(':focus-visible')) target.scrollIntoView({block:'nearest'});
  }
}

function persist() {
  try {
    localStorage.setItem(storageKey,JSON.stringify({current:places(),previous}));
    $('save').innerHTML = icon('check')+'Saved locally';
  } catch {
    $('save').textContent = 'Unsaved';
    error('This browser blocked storage. Download the plan to keep your changes.');
  }
}

function commit(next, message, focusId, undo=false) {
  previous = undo ? null : places();
  plan.guests.forEach((g,i) => {g.place = next[i];});
  if (dialog.open) dialog.close();
  error();
  persist();
  render(focusId);
  say(message);
}

function unavailable(g, place) {
  const other = occupant(place);
  if (other === g) return 'Current place';
  if (other && !g.place) return 'Waiting guests need an empty place';
  if (g.needsAisle && !aisle(place)) return g.name+' needs an aisle';
  if (other?.needsAisle && !aisle(g.place)) return other.name+' needs an aisle';
  return '';
}

function change(id, destination) {
  const g = person(id), other = destination && occupant(destination);
  if (destination && unavailable(g,destination)) return;
  const next = plan.guests.map(p => p===g ? destination : p===other ? g.place : p.place);
  const who = g.name + ' ('+g.party+')';
  const msg = other ? who+' and '+other.name+' swapped places.' :
    destination ? who+' seated at '+destination+'.' : who+' moved to waiting.';
  const source = g.place ? 'place-'+g.place : 'place-'+destination;
  commit(next,msg,source);
}

function option(g, place, choosePerson) {
  const other = occupant(place), reason = unavailable(g,place);
  const action = choosePerson ? (g.place ? 'Move from '+g.place : 'Seat') :
    (other ? 'Swap' : g.place ? 'Move' : 'Seat');
  const info = choosePerson ? name(g) : other ? name(other) : '<strong>Empty</strong>';
  return '<button class="option" data-id="'+g.id+'" data-to="'+place+'" '+(reason?'disabled':'')+'>'+
    (choosePerson?'':'<span class="code">'+place+(aisle(place)?aisleTag('Aisle'):'')+'</span>')+
    '<span class="identity">'+info+(choosePerson&&g.needsAisle?aisleTag('Needs aisle'):'')+'</span>'+
    (reason?'<span class="reason">'+escapeText(reason)+'</span>':'<span class="verb">'+action+icon('right')+'</span>')+'</button>';
}

function show(mode,intro,choices,actions='') {
  dialog.className = mode;
  $('status').textContent = '';
  $('intro').innerHTML = intro;
  $('choices').innerHTML = choices;
  $('actions').innerHTML = actions+'<button id="cancel">Cancel</button>';
  $('cancel').onclick = () => dialog.close();
  dialog.showModal();
  $('choices').scrollTop = 0;
}

function pickPlace(g) {
  const location = g.place ? tableFor(g.place).name+' '+g.place : 'Waiting';
  let prompt = g.place ? 'Choose an empty place to move or a guest to swap.' : 'Waiting guests need an empty place.';
  if (!g.place && g.needsAisle) {
    prompt = plan.aislePlaces.some(p=>!occupant(p)) ? 'Choose an empty aisle place.' :
      'All aisle places are taken. Free up W1, H1 or G1 first.';
  }
  const intro = '<h2 id="title">'+escapeText(g.name)+'</h2><div class="detail">'+escapeText(g.party)+' · '+location+
    (g.needsAisle?aisleTag('Needs aisle'):'')+'</div>'+
    (g.note?'<p class="note">'+escapeText(g.note)+'</p>':'')+
    '<p class="prompt">'+prompt+'</p>';
  const rows = plan.tables.map(t => {
    const seats = t.places.filter(p => g.place || !occupant(p));
    if (!seats.length) return '';
    return '<section class="'+t.id+'"><h3>'+t.name+'</h3>'+seats.map(p=>option(g,p,false)).join('')+'</section>';
  }).join('');
  show(g.place?'swap':'assign',intro,rows,g.place?'<button class="remove" id="remove">Move to waiting</button>':'');
  if (g.place) $('remove').onclick = () => change(g.id,null);
}

function fillPlace(place) {
  const intro = '<h2 id="title">'+tableFor(place).name+' '+place+'</h2><div class="detail">Empty place'+(aisle(place)?aisleTag('Aisle'):'')+'</div><p class="prompt">Seat a waiting guest or move a seated guest here.</p>';
  const rows = [
    ['Waiting',waiting()],
    ['Seated',plan.guests.filter(g=>g.place)]
  ].map(([label,guests])=>guests.length?'<section><h3>'+label+'</h3>'+guests.map(g=>option(g,place,true)).join('')+'</section>':'').join('');
  show('fill',intro,rows);
}

$('waiting').onclick = event => {
  const button = event.target.closest('[data-guest]');
  if (button) pickPlace(person(button.dataset.guest));
};
$('tables').onclick = event => {
  const seat = event.target.closest('[data-place]');
  if (!seat) return;
  const place = seat.dataset.place, g = occupant(place);
  if (g) pickPlace(g);
  else fillPlace(place);
};
$('choices').onclick = event => {
  const button = event.target.closest('button[data-to]');
  if (button) change(button.dataset.id,button.dataset.to);
};
$('close').onclick = () => dialog.close();
$('undo').onclick = () => {
  if (previous) commit(previous,'Last change undone.','open',true);
};
$('download').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(plan,null,2)+'\n'],{type:'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'maple-hall-supper.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
$('open').onclick = () => $('file').click();

function checkPlaces(list) {
  if (!Array.isArray(list) || list.length !== plan.guests.length) throw Error('The guest list has changed.');
  const taken = new Set();
  list.forEach((p,i) => {
    if (p===null) return;
    if (!tableFor(p)) throw Error('The plan contains an unknown place.');
    if (taken.has(p)) throw Error('Two guests have place '+p+'.');
    if (plan.guests[i].needsAisle && !aisle(p)) throw Error(plan.guests[i].name+' needs an aisle place.');
    taken.add(p);
  });
  return list;
}

function sameDetails(a,b) {
  if (a===b) return true;
  if (!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length===Object.keys(b).length && keys.every(k => Object.hasOwn(b,k)&&sameDetails(a[k],b[k]));
}

$('file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  try {
    const read = JSON.parse(await file.text());
    if (!Array.isArray(read?.guests)) throw Error('Choose a Maple Hall supper plan.');
    const next = read.guests.map(g=>g?.place);
    if (!sameDetails(original,{...read,guests:read.guests.map((g,i)=>({...g,place:original.guests[i]?.place}))})) throw Error('The event details or guest list differ. Choose the original Maple Hall supper or a saved copy.');
    checkPlaces(next);
    if (next.every((p,i)=>p===plan.guests[i].place)) {
      error();
      say('This plan is already open.');
    } else commit(next,'Opened '+file.name+'.','open');
  } catch (err) {
    error('Could not open plan. '+(err instanceof SyntaxError?'Choose a valid JSON file.':err.message));
  }
};

async function start() {
  const response = await fetch('supper.json');
  original = await response.json();
  plan = structuredClone(original);
  previous = null;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored) {
      checkPlaces(stored.current).forEach((p,i)=>{plan.guests[i].place=p;});
      previous = stored.previous && checkPlaces(stored.previous);
    }
    $('save').innerHTML = icon('check')+'Saved locally';
  } catch {
    error('The saved plan could not be read. Open a downloaded copy to recover your changes.');
  }
  render();
}
start().catch(()=>error('Could not load supper.json. Reload the page to try again.'));
