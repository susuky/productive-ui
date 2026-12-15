const sets = [
  { artist: "Night Relay", time: "19:45", inputs: [
    ["Kick", "D4", "Short"], ["Snare", "M57", "Clip"], ["Lead vocal", "V7", "Tall"],
    ["Overhead L", "C8", "Boom"], ["Overhead R", "C8", "Boom"], ["Bass amp", "D4", "Short"],
    ["Keys vocal", "V7", "Boom"], ["Guitar L", "M57", "Short"], ["Guitar R", "M57", "Short"],
    ["Drum vocal", "V7", "Boom"], ["Talkback", "V7 S", "Desk"], ["Guest vocal", "V7", "Tall"]
  ]},
  { artist: "Low Tide", time: "21:00", inputs: [
    ["Lead vocal", "V7", "Tall"], ["Kick", "D4", "Short"], ["Snare", "M57", "Clip"],
    ["Guitar", "M57", "Short"], ["Cello", "C8", "Boom"], ["Backing vocal", "V7 S", "Boom"],
    ["Room L", "C8", "Tall"], ["Room R", "C8", "Tall"]
  ]}
];
const silhouettes = {
  "V7": '<path d="M-10 -7 -6 33H6L10 -7Z"/><rect x="-12" y="-32" width="24" height="28" rx="10"/><path d="M-13 -18H13M-11 -14H11M-9 -8H9M-6 27H6"/>',
  "V7 S": '<path d="M-10 -7 -6 33H6L10 -7Z"/><rect x="-12" y="-32" width="24" height="28" rx="10"/><path d="M-13 -18H13M-11 -14H11M-9 -8H9M-6 27H6"/><rect x="-3" y="3" width="6" height="14" rx="2" fill="#26423d"/><path d="M-2 6H2" stroke="white"/>',
  "D4": '<rect x="-18" y="-26" width="36" height="42" rx="10"/><path d="M-17 -14H17M-17 -9H17M-14 12H14M-8 16V29H8V16Z"/><circle cx="0" cy="2" r="5" fill="#284c43"/>',
  "C8": '<rect x="-5" y="-34" width="10" height="68" rx="2"/><path d="M-5 -28H5M-5 -24H5M-5 -20H5M-5 25H5"/>',
  "M57": '<path d="M-7 -20H7V2L5 32H-5L-7 2Z"/><rect x="-9" y="-32" width="18" height="23" rx="3"/><path d="M-9 -26H9M-9 -22H9M-9 -15H9M-5 26H5"/>'
};
const element = id => document.getElementById(id);
const show = element("show");
const group = element("group");
const replace = element("replace");
const inputs = element("inputs");
const undo = element("undo");
const clearButton = element("clear");
const apply = element("assign");
const state = JSON.parse(localStorage.getItem("pier-stage-inputs")) || { index: 0, sets };
const current = () => state.sets[state.index];
const persist = () => localStorage.setItem("pier-stage-inputs", JSON.stringify(state));
const selected = new Set();
const number = id => String(id + 1).padStart(2, "0");
const matching = model => current().inputs.flatMap((row, id) => row[1] === model ? [id] : []);
const line = count => count === 1 ? "input" : "inputs";
const identity = id => current().inputs[id][1];

sets.forEach(({artist, time}, i) => show.add(new Option(time + "  " + artist, i)));
show.value = String(state.index);
Object.keys(silhouettes).forEach(name => replace.add(new Option(name, name)));

function channelList(ids) {
  const parts = [];
  for (let i = 0; i < ids.length; i++) {
    const start = ids[i];
    while (ids[i + 1] === ids[i] + 1) i++;
    parts.push(start === ids[i] ? number(start) : number(start) + "–" + number(ids[i]));
  }
  return parts.join(", ");
}
function update(notice = "") {
  const total = selected.size;
  inputs.querySelectorAll("input").forEach(input => {
    input.checked = selected.has(Number(input.value));
  });
  for (const button of group.children) {
    const ids = matching(button.value);
    const exact = ids.length === total && ids.every(id => selected.has(id));
    button.setAttribute("aria-pressed", String(exact));
  }
  clearButton.hidden = total === 0;
  replace.disabled = total === 0;
  for (const option of replace.options) {
    if (option.value) option.disabled = ![...selected].some(id => identity(id) !== option.value);
  }
  if (!total || replace.selectedOptions[0]?.disabled) replace.value = "";
  const targets = [...selected].filter(id => identity(id) !== replace.value).sort((a,b) => a - b);
  apply.disabled = !replace.value || !targets.length;
  apply.textContent = targets.length ? "Apply " + targets.length : "Apply";
  undo.disabled = !current().last;
  const description = current().last?.map(([id]) => number(id)).join(", ");
  undo.title = description ? "Undo last change to " + description : "No previous change to this set";
  undo.setAttribute("aria-label", description ? undo.title : "Undo");
  element("artist").textContent = current().artist;
  element("channels").textContent = notice || (total ? "Ch " + channelList(targets) : current().inputs.length + " inputs");
}
function draw(notice = "") {
  const rows = current().inputs;
  group.replaceChildren();
  selected.clear();
  const counts = Object.keys(silhouettes).map(key => [key, matching(key).length]).filter(([,count]) => count);
  for (const [key, count] of counts) {
    const button = document.createElement("button");
    button.value = key;
    button.title = "Select " + count + " " + key + " " + line(count);
    button.setAttribute("aria-label", "Select " + key + " ×" + count);
    button.innerHTML = '<svg aria-hidden="true" viewBox="-34 -38 68 76"><g transform="rotate(-24)" fill="currentColor" stroke="#153733" stroke-width="1.7" stroke-linejoin="round">' + silhouettes[key] + '</g></svg><span class="model">' + key + '</span><span class="qty">×' + count + '</span>';
    button.onclick = () => {
      const active = button.getAttribute("aria-pressed") === "true";
      selected.clear();
      if (!active) matching(key).forEach(id => selected.add(id));
      replace.value = "";
      update();
    };
    group.append(button);
  }
  inputs.replaceChildren();
  let column;
  rows.forEach(([source, mic, stand], id) => {
    if (id === 0 || id === Math.ceil(rows.length / 2)) {
      column = document.createElement("div");
      column.className = "column";
      column.innerHTML = '<div class="titles" aria-hidden="true"><span></span><span>Ch</span><span>Source</span><span>Mic</span><span>Stand</span></div>';
      inputs.append(column);
    }
    const label = document.createElement("label");
    label.innerHTML = '<input type="checkbox" value="' + id + '"><span class="ch">' + number(id) + '</span><span class="source">' + source + '</span><span class="mic">' + mic + '</span><span class="stand">' + stand + '</span>';
    label.querySelector("input").onchange = event => {
      if (event.target.checked) selected.add(id);
      else selected.delete(id);
      update();
    };
    column.append(label);
  });
  update(notice);
}
function keepChannelVisible(input) {
  input.closest("label").scrollIntoView({block:"nearest"});
}
inputs.addEventListener("focusin", event => {
  if (event.target.matches(":focus-visible")) keepChannelVisible(event.target);
});
window.addEventListener("resize", () => {
  if (inputs.contains(document.activeElement)) keepChannelVisible(document.activeElement);
});
function reveal(id) {
  const input = inputs.querySelector('input[value="' + id + '"]');
  input.focus({preventScroll:true});
  keepChannelVisible(input);
}
show.onchange = () => {
  state.index = Number(show.value);
  persist();
  draw();
};
replace.onchange = () => update();
clearButton.onclick = () => {
  selected.clear();
  update();
  group.firstElementChild.focus();
};
apply.onclick = () => {
  const to = replace.value;
  const before = [...selected].filter(id => identity(id) !== to).map(id => [id, identity(id)]);
  current().last = before;
  before.forEach(([id]) => { current().inputs[id][1] = to; });
  persist();
  draw(before.length === 1 ? "Ch " + number(before[0][0]) + " → " + to : before.length + " inputs → " + to);
  reveal(before[0][0]);
};
undo.onclick = () => {
  const edits = current().last;
  edits.forEach(([id, previous]) => { current().inputs[id][1] = previous; });
  delete current().last;
  persist();
  const [id, model] = edits[0];
  draw(edits.length === 1 ? "Restored " + number(id) + " · " + model : "Restored " + edits.length + " inputs");
  reveal(id);
};
element("csv").onclick = () => {
  const {artist, time, inputs: rows} = current();
  const data = [["Stage","Artist","Set","Channel","Source","Mic","Stand"], ...rows.map((row, id) => ["Pier Stage", artist, time, number(id), ...row])];
  const url = URL.createObjectURL(new Blob([data.map(row => row.join(",")).join("\r\n") + "\r\n"], {type:"text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = artist.replace(" ", "-") + "-inputs.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
draw();
