const $ = id => document.getElementById(id);
const letters = "ABCDEF";
const palette = [
  ["Porcelain", "#fff2d6"],
  ["Juniper", "#14594f"],
  ["Sea glass", "#67c4b8"],
  ["Poppy", "#f24c21"],
  ["Marigold", "#f7ac35"],
  ["Ink", "#1d2940"],
];

function sample() {
  const rows = Array.from({ length: 18 }, (_, r) => Array.from({ length: 11 }, (_, b) => {
    const d = Math.abs(r - 9) + Math.abs(b - 5);
    const end = Math.min(r, 18 - r) + Math.abs(b - 5);
    if (b === 0 || b === 10) return r % 3 === 0 ? 4 : 5;
    if (d <= 5) return [5, 4, 3, 3, 0, 5][d];
    if (end <= 4) return [3, 0, 2, 1, 5][end];
    return d === 6 ? 2 : d === 7 ? 1 : 0;
  }));
  return project({ name: "Desert bloom", rows, repeats: 5, palette }, "sample");
}

const key = "loomlet.projects";
const pencil = '<svg aria-hidden="true"><use href="#edit"/></svg>';
const arrow = '<svg aria-hidden="true"><use href="#go"/></svg>';
const $all = selector => [...document.querySelectorAll(selector)];
const compact = matchMedia("(max-width: 37rem)");
const total = design => design.rows.length * design.repeats;
const amount = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"}`;
const active = () => patterns[0];
let patterns;
let work;
let bead = 0;
let stored = null;
let pending = false;

function project(design, id = crypto.randomUUID()) {
  return { id, design, done: 0, selected: 3, symbols: false, weaving: false, undo: [], redo: [] };
}

function error(message, retry = false) {
  $("message").textContent = message;
  $("problem").hidden = !message;
  $("retry").hidden = !retry;
}

// Preserve this tab's active pattern and tools when a sibling tab saves.
function merge(raw) {
  const remote = raw ? JSON.parse(raw) : [];
  const base = stored ? JSON.parse(stored) : [sample()];
  const find = (list, item) => list.find(p => p.id === item.id);
  const same = (a, b) => a?.done === b?.done && JSON.stringify(a?.design) === JSON.stringify(b?.design);
  const open = active();
  const merged = [];
  let copied = false;
  for (const item of patterns) {
    const before = find(base, item);
    const latest = find(remote, item);
    if (same(latest, before) || same(item, latest)) {
      merged.push(item);
    } else if (same(item, before)) {
      if (latest) merged.push(latest);
    } else {
      const design = { ...item.design, name: item.design.name.slice(0, 43) + " (copy)" };
      merged.push({ ...item, id: crypto.randomUUID(), design });
      copied = true;
    }
  }
  for (const item of remote) {
    if (!find(merged, item) && !same(item, find(base, item))) merged.push(item);
  }
  patterns = merged;
  stored = raw;
  if (active() !== open) {
    if (open && active()?.id === open.id) {
      const { selected, symbols, weaving } = open;
      Object.assign(active(), { selected, symbols, weaving });
    }
    if (active() && work && !resized(active().design)) {
      work = active().design;
      refresh();
      mode();
    } else openPattern();
  }
  return copied;
}

function synchronize() {
  if (pending || stroke || document.hidden || document.querySelector("dialog:modal") || !$("problem").hidden && !$("retry").hidden) return;
  try {
    const raw = localStorage.getItem(key);
    if (stored !== raw) merge(raw);
  } catch {
    error("Can’t read saved patterns. Check browser storage or export this pattern.");
  }
}

function writePatterns() {
  if (!pending) return;
  pending = false;
  try {
    const raw = localStorage.getItem(key);
    const copied = stored !== raw && merge(raw);
    const next = JSON.stringify(patterns);
    localStorage.setItem(key, next);
    stored = next;
    sessionStorage.removeItem(key);
    error(copied ? "Another tab changed this pattern. Both versions are in Patterns." : "");
  } catch {
    error("Couldn’t save on this device. Export your pattern or free up space and retry.", true);
  }
}

function save() {
  // Read the latest library and commit while no other tab can write it.
  if (pending) return;
  pending = true;
  if (navigator.locks) navigator.locks.request(key, writePatterns);
  else writePatterns();
}

function load() {
  let resume;
  try {
    resume = sessionStorage.getItem(key);
    if (resume) {
      ({stored, patterns} = JSON.parse(resume));
    } else {
      stored = localStorage.getItem(key);
      patterns = stored ? JSON.parse(stored) : [sample()];
    }
  } catch {
    patterns = [sample()];
    error("Can’t open saved patterns. Allow browser storage or export your changes.", true);
  }
  openPattern();
  if (resume) save();
}

function openPattern() {
  work = active()?.design;
  bead = 0;
  $("editor").hidden = !work;
  $("empty").hidden = !!work;
  $("export").disabled = !work;
  if (work) {
    chart();
    mode();
  } else {
    document.title = "Loomlet · Bead loom patterns";
  }
}

function choose(index) {
  patterns.unshift(...patterns.splice(index, 1));
  openPattern();
  save();
  $("catalog").close();
  $("mode").focus();
}

function swatch(node, index) {
  node.style.setProperty("--glass", work.palette[index][1]);
  node.dataset.code = letters[index];
}

function chart() {
  $("chart").style.setProperty("--rows", work.rows.length);
  $("chart").style.setProperty("--width", work.rows[0].length);
  $("chart").innerHTML = work.rows.map((row, r) =>
    `<div class="column"><b>${r+1}</b>${row.map(() => '<button><i class="gem" aria-hidden="true"></i></button>').join("")}</div>`
  ).join("");
  $("colors").innerHTML = work.palette.map((_, i) =>
    `<div class="color"><button class="pick"><i class="gem" aria-hidden="true"></i><strong>${letters[i]}</strong> <span></span> <b></b><span class="sr-only"> beads</span></button>
      <button class="tint">${pencil}</button></div>`
  ).join("");
  refresh();
}

function refresh() {
  const { selected, symbols, undo, redo, weaving, done } = active();
  const width = work.rows[0].length;
  const length = total(work);
  const cells = work.rows.flat();
  document.title = `${work.name} · ${weaving ? "Weave" : "Design"} · Loomlet`;
  $("name").textContent = work.name;
  $("settings").setAttribute("aria-label", `Edit ${work.name}`);
  $("chart").classList.toggle("symbols", symbols);
  $("letters").setAttribute("aria-pressed", symbols);
  $("dimensions").innerHTML = `${amount(work.repeats, "repeat")} · ${amount(length, "row")} ${pencil}`;
  $("undo").disabled = !undo.length;
  $("redo").disabled = !redo.length;
  $all(".column button").forEach((button, i) => {
    const r = Math.floor(i / width);
    button.tabIndex = i === bead ? 0 : -1;
    button.setAttribute("aria-label", `Row ${1 + r}, bead ${1 + i % width}, ${letters[cells[i]]} ${work.palette[cells[i]][0]}`);
    swatch(button.firstElementChild, cells[i]);
    if (i % width === 0) button.parentElement.classList.toggle("here", r === done % work.rows.length && done < length);
  });
  $all(".pick").forEach((button, i) => {
    const name = work.palette[i][0];
    button.setAttribute("aria-pressed", i === selected);
    button.querySelector("span").textContent = name;
    swatch(button.firstElementChild, i);
    button.nextElementSibling.setAttribute("aria-label", `Edit color ${letters[i]} ${name}`);
  });
  $("activeColor").innerHTML = "<span></span>" + pencil;
  $("activeColor").firstElementChild.textContent = letters[selected] + " · " + work.palette[selected][0];
  $("activeColor").setAttribute("aria-label", "Edit color " + $("activeColor").textContent);
  $("mode").innerHTML = weaving ? "Design " + pencil : done === length ? "Finished" + arrow : `Weave ${arrow}`;
  quantities();
  preview();
}

function quantities() {
  const { weaving, done } = active();
  const counts = work.palette.map(() => 0);
  const start = weaving ? done : 0;
  for (let row = start; row < total(work); row++) {
    for (const color of work.rows[row % work.rows.length]) counts[color]++;
  }
  const count = (total(work) - start) * work.rows[0].length;
  document.querySelector("aside h2").textContent = weaving ? "Beads left" : "Bead colors";
  $("colors").classList.toggle("many", count > 9999);
  $("count").textContent = weaving ? count : amount(count, "bead");
  $("mobileCount").textContent = amount(count, "bead") + " left";
  $all(".pick b").forEach((value, i) => {
    value.textContent = counts[i];
    value.nextElementSibling.textContent = counts[i] === 1 ? " bead" : " beads";
  });
}

function advanceHistory(name) {
  const stack = active()[name];
  stack.push({ design: work, done: active().done });
  if (stack.length > 30) stack.shift();
}

function commit(next) {
  if (JSON.stringify(next) === JSON.stringify(work)) return;
  advanceHistory("undo");
  active().redo.length = 0;
  replace(next, 0);
}

function resized(next, restore = 0) {
  return next.rows.length !== work.rows.length || next.rows[0].length !== work.rows[0].length
    || total(next) < active().done || total(work) < restore;
}

function replace(next, restore) {
  const changed = resized(next, restore);
  if (changed) {
    bead = 0;
    active().done = restore;
    delete active().jumpFrom;
  }
  if (active().jumpFrom > total(next)) delete active().jumpFrom;
  active().design = work = next;
  if (changed) chart();
  else refresh();
  save();
}

function rewind(from, to) {
  const entry = active()[from].at(-1);
  if (!entry) return;
  const apply = () => {
    advanceHistory(to);
    active()[from].pop();
    replace(entry.design, entry.done);
    const button = $(from);
    if (button.disabled && document.activeElement === document.body) $(to).focus();
  };
  if (active().done && resized(entry.design, entry.done)) {
    confirmChange("Change the grid?", `This restores the pattern with ${amount(entry.done, "row")} marked woven.`, "Restore", apply);
  } else apply();
}

function pick(i) {
  active().selected = i;
  refresh();
  save();
}

$("letters").onclick = () => {
  active().symbols = !active().symbols;
  refresh();
  save();
};
$("colors").onclick = event => {
  const color = event.target.closest(".color");
  if (!color) return;
  const i = $all(".color").indexOf(color);
  if (event.target.closest(".pick")) pick(i);
  else editColor(i);
};
$("activeColor").onclick = () => editColor(active().selected);
$("chart").onclick = event => {
  const button = event.target.closest("button");
  if (!button) return;
  const buttons = $all(".column button");
  buttons[bead].tabIndex = -1;
  bead = buttons.indexOf(button);
  button.tabIndex = 0;
  paint(bead);
};

function paint(i) {
  const width = work.rows[0].length;
  const r = Math.floor(i / width);
  if (work.rows[r][i % width] === active().selected) return;
  const next = structuredClone(work);
  next.rows[r][i % width] = active().selected;
  commit(next);
  $("notice").textContent = `Row ${r + 1}, bead ${i % width + 1} changed to ${work.palette[active().selected][0]}.`;
}

// A mouse stroke is one change. Touch keeps native panning and tap-to-paint.
let stroke;
$("chart").onpointerdown = event => {
  const button = event.target.closest("button");
  if (event.pointerType !== "mouse" || event.button !== 0 || !button) return;
  const buttons = $all(".column button");
  stroke = { buttons, last: buttons.indexOf(button), design: structuredClone(work) };
};
$("chart").onpointerover = event => {
  const button = event.target.closest("button");
  if (!stroke || !button || event.buttons !== 1) return;
  const { buttons, last, design } = stroke;
  const to = buttons.indexOf(button);
  if (to === last) return;
  const width = design.rows[0].length;
  const row = Math.floor(last / width);
  const dr = Math.floor(to / width) - row;
  const db = to % width - last % width;
  const steps = Math.max(Math.abs(dr), Math.abs(db));
  for (let i = 0; i <= steps; i++) {
    const r = row + Math.round(dr * i / steps);
    const b = last % width + Math.round(db * i / steps);
    design.rows[r][b] = active().selected;
    swatch(buttons[r * width + b].firstElementChild, active().selected);
  }
  stroke.last = to;
};
function finishStroke() {
  if (stroke) commit(stroke.design);
  stroke = null;
}
window.addEventListener("pointerup", finishStroke);
window.addEventListener("blur", finishStroke);

$("chart").onkeydown = event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const code = letters.indexOf(event.key.toUpperCase());
  if (code >= 0) {
    pick(code);
    $("notice").textContent = `Selected ${work.palette[code][0]}.`;
    return;
  }
  const width = work.rows[0].length;
  const r = Math.floor(bead / width);
  const b = bead % width;
  const vertical = compact.matches;
  const x = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
  const y = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
  if (!x && !y) return;
  event.preventDefault();
  const row = r + (vertical ? y : x);
  const col = b + (vertical ? x : y);
  if (!work.rows[row] || col < 0 || col >= width) return;
  const buttons = $all(".column button");
  buttons[bead].tabIndex = -1;
  bead = row * width + col;
  buttons[bead].tabIndex = 0;
  buttons[bead].focus();
};

$("undo").onclick = () => rewind("undo", "redo");
$("redo").onclick = () => rewind("redo", "undo");
document.addEventListener("keydown", event => {
  if (!work || document.querySelector("dialog:modal")) return;
  const tag = event.target?.tagName;
  const editing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target?.isContentEditable;
  if (!editing && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "m") {
    event.preventDefault();
    $("mode").click();
    return;
  }
  if (active().weaving || !event.ctrlKey && !event.metaKey) return;
  if (event.key.toLowerCase() === "z") {
    event.preventDefault();
    if (event.shiftKey) $("redo").click();
    else $("undo").click();
  }
});
function preview() {
  const w = work.rows.length * 10;
  const h = work.rows[0].length * 8;
  const tiles = work.rows.map((row,r) => row.map((i,b) =>
    `<rect x="${10*r}" y="${8*b}" width="9.8" height="7.9" rx="1.7" fill="${work.palette[i][1]}"/>`
  ).join("")).join("");
  $("strip").innerHTML = `<svg aria-hidden="true" viewBox="0 0 ${w*work.repeats} ${h}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="light">
        <stop offset="0" stop-color="#000" stop-opacity=".2"/>
        <stop offset=".26" stop-color="#fff" stop-opacity=".3"/>
        <stop offset=".6" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#190900" stop-opacity=".28"/>
      </linearGradient>
      <pattern id="shine" width="10" height="8" patternUnits="userSpaceOnUse">
        <rect width="9.8" height="7.9" rx="1.7" fill="url(#light)"/>
      </pattern>
      <g id="motif">${tiles}</g>
    </defs>
    ${Array.from({length: work.repeats},(_,i)=>`<use href="#motif" x="${w*i}"/>`).join("")}
    <rect width="100%" height="100%" fill="url(#shine)"/>
  </svg>`;
  $("strip").style.setProperty("--ratio", w * work.repeats / h);
  const {done} = active();
  const length = total(work);
  const position = document.createElement("span");
  position.id = "marker";
  position.style.setProperty("--position", (Math.min(done + .5, length) / length * 100) + "%");
  position.style.setProperty("--anchor", (Math.min(done + .5, length) / length * -100) + "%");
  position.textContent = done === length ? "Complete" : `Row ${done + 1} of ${length}`;
  $("strip").append(position);
  if (active().weaving) {
    strip.style.setProperty("--cursor", position.style.getPropertyValue("--position"));
    strip.style.setProperty("--column", (100 / length) + "%");
    strip.setAttribute("aria-valuemax", length);
    strip.setAttribute("aria-valuenow", Math.min(done+1,length));
    strip.setAttribute("aria-valuetext", position.textContent);
    $("rowNumber").max = length;
    $("rowNumber").value = done === length ? "" : done + 1;
    $("undoJump").hidden = active().jumpFrom === undefined;
  }
  if (!active().weaving) $("notice").textContent = position.textContent;
}

function mode() {
  const { weaving } = active();
  document.querySelector(".desk").classList.toggle("in-progress", weaving);
  document.querySelector(".tile").hidden = weaving;
  $("weaving").hidden = !weaving;
  $("activeColor").disabled = weaving;
  $("dimensions").disabled = weaving;
  $("settings").disabled = weaving;
  for (const button of $all(".color button")) button.disabled = weaving;
  const bracelet = document.querySelector(".bracelet");
  $("seek").hidden = !weaving;
  if (weaving) {
    $("meter").after(bracelet);
    strip.tabIndex = 0;
    strip.setAttribute("role", "slider");
    strip.setAttribute("aria-label", "Full bracelet, next row");
    strip.setAttribute("aria-valuemin", "1");
    rowGuide();
  } else {
    document.querySelector(".desk").append(bracelet);
    for (const name of ["tabindex","role","aria-label","aria-valuemin","aria-valuemax","aria-valuenow","aria-valuetext"]) strip.removeAttribute(name);
  }
}

function rowGuide() {
  const { done } = active();
  const length = total(work);
  const finished = done === length;
  const index = done % work.rows.length;
  const row = work.rows[index];
  $("current").textContent = finished ? "Bracelet complete" : `Row ${done + 1} of ${length}`;
  $("repeat").textContent = finished ? `${amount(length, "row")} woven` : `Repeat ${1 + Math.floor(done / work.rows.length)} of ${work.repeats}`;
  $("meter").max = length;
  $("meter").value = done;
  $("previous").disabled = !done;
  $("next").innerHTML = finished ? "Start over" : `<svg aria-hidden="true"><use href="#check"/></svg> Finish row ${done + 1}`;
  $("thread").replaceChildren();
  $("recipe").replaceChildren();
  if (finished) {
    $("thread").innerHTML = '<svg aria-hidden="true"><use href="#flower"/></svg>';
  } else {
    const sequence = [];
    for (const i of row) {
      if (i === sequence.at(-1)?.index) sequence.at(-1).count++;
      else sequence.push({ index: i, count: 1 });
      const cell = document.createElement("div");
      cell.innerHTML = `<i class="gem"></i><b>${letters[i]}</b>`;
      swatch(cell.firstChild, i);
      $("thread").append(cell);
    }
    $("recipe").innerHTML = '<h3>String left to right</h3><ol></ol>';
    for (const {index, count} of sequence) {
      const item = document.createElement("li");
      item.innerHTML = `<i class="gem" aria-hidden="true"></i><b>${count} × ${letters[index]}</b> <span></span>`;
      swatch(item.firstChild, index);
      item.querySelector("span").textContent = work.palette[index][0];
      $("recipe").lastElementChild.append(item);
    }
  }
  $("notice").textContent = $("current").textContent + ". " + $all("#recipe li").map(item => item.textContent).join(", ");
}

function mark(done, jumpFrom) {
  active().done = done;
  active().jumpFrom = jumpFrom;
  rowGuide();
  quantities();
  preview();
  save();
}

function jumpTo(next) {
  if (next === active().done) { preview(); return; }
  mark(next, active().done);
}

$("seek").onsubmit = event => {
  event.preventDefault();
  jumpTo($("rowNumber").valueAsNumber - 1);
  $("strip").focus({preventScroll:true});
};
$("undoJump").onclick = () => {
  mark(active().jumpFrom);
  $("strip").focus({preventScroll:true});
};
const strip = $("strip");
function rowAt(clientX) {
  const {left, width} = strip.getBoundingClientRect();
  return Math.max(0, Math.min(total(work) - 1, Math.floor((clientX - left) * total(work) / width)));
}
strip.onpointerdown = event => {
  if (!active().weaving || !event.isPrimary || event.button !== 0) return;
  strip.setPointerCapture(event.pointerId);
};
strip.onpointermove = event => {
  if (!strip.hasPointerCapture(event.pointerId)) return;
  const row = rowAt(event.clientX);
  strip.style.setProperty("--cursor", (row + .5) / total(work) * 100 + "%");
  $("rowNumber").value = row + 1;
};
strip.onpointercancel = () => { if (active().weaving) preview(); };
strip.onpointerup = event => {
  if (!strip.hasPointerCapture(event.pointerId)) return;
  strip.releasePointerCapture(event.pointerId);
  jumpTo(rowAt(event.clientX));
};
strip.onkeydown = event => {
  if (!active().weaving) return;
  const {done} = active(), length = total(work);
  const moves = { ArrowRight: done+1, ArrowLeft: done-1, ArrowUp: done+1, ArrowDown: done-1,
    Home: 0, End: length-1, PageUp: done+10, PageDown: done-10 };
  if (Object.hasOwn(moves,event.key)) {
    event.preventDefault();
    jumpTo(Math.max(0,Math.min(length-1,moves[event.key])));
  }
};

function confirmChange(title, message, action, onConfirm) {
  $("confirmTitle").textContent = title;
  $("consequence").textContent = message;
  $("accept").textContent = action;
  $("accept").onclick = onConfirm;
  $("confirm").showModal();
}

$("mode").onclick = () => {
  const toggle = () => {
    active().weaving = !active().weaving;
    refresh();
    mode();
    save();
    if (active().weaving) $("current").focus();
    else $("mode").focus();
  };
  if (active().weaving && active().done) {
    confirmChange("Edit all repeats?", "Your changes will also appear in rows marked as woven. Your place stays saved.", "Edit pattern", toggle);
  } else toggle();
};

$("previous").onclick = () => {
  mark(active().done - 1);
  if ($("previous").disabled) $("next").focus();
};
$("next").onclick = () => {
  if (active().done === total(work)) {
    confirmChange("Weave again?", "This resets the row counter to the first row.", "Start over", () => mark(0));
  } else mark(active().done + 1);
};

let creating;
function gridNote() {
  const { width, rows, times } = $("patternForm").elements;
  const crop = !creating && (width.valueAsNumber < work.rows[0].length || rows.valueAsNumber < work.rows.length);
  const restart = !creating && active().done && (width.valueAsNumber !== work.rows[0].length ||
    rows.valueAsNumber !== work.rows.length || times.valueAsNumber * work.rows.length < active().done);
  $("sizeNote").textContent = [
    crop ? "Beads outside the new grid will be trimmed." : "",
    restart ? "This size change restarts weaving at row 1." : "",
  ].join(" ").trim();
  $("apply").textContent = creating ? "Create" : restart ? "Resize & restart" : "Save";
}

function setup(fresh) {
  creating = fresh;
  $("setupTitle").textContent = fresh ? "New pattern" : "Edit pattern";
  $("title").value = fresh ? "" : work.name;
  $("width").value = fresh ? 9 : work.rows[0].length;
  $("rows").value = fresh ? 12 : work.rows.length;
  $("times").value = fresh ? 6 : work.repeats;
  gridNote();
  $("setup").showModal();
}
$("new").onclick = $("start").onclick = () => setup(true);
$("settings").onclick = $("dimensions").onclick = () => setup(false);
$("patternForm").oninput = gridNote;
$("patternForm").onsubmit = event => {
  event.preventDefault();
  const source = creating ? [] : work.rows;
  const rows = Array.from({length: $("rows").valueAsNumber}, (_, r) =>
    Array.from({length: $("width").valueAsNumber}, (_, b) => source[r]?.[b] ?? 0));
  const design = {
    name: $("title").value.trim(), rows, repeats: $("times").valueAsNumber,
    palette: creating ? palette : work.palette,
  };
  $("setup").close();
  if (creating) {
    patterns.unshift(project(design));
    choose(0);
  } else {
    commit(design);
    mode();
  }
};

let colorIndex;
function editColor(i) {
  colorIndex = i;
  $("tintTitle").textContent = "Edit color " + letters[i];
  $("shade").value = work.palette[i][0];
  $("hue").value = work.palette[i][1];
  const count = work.rows.flat().filter(c => c === i).length * work.repeats;
  $("tintNote").textContent = count ? `Changes ${amount(count, "bead")} across the bracelet.` : "";
  $("tint").showModal();
}
$("colorForm").onsubmit = event => {
  event.preventDefault();
  const next = structuredClone(work);
  next.palette[colorIndex] = [$("shade").value.trim(), $("hue").value];
  $("tint").close();
  commit(next);
};
for (const cancel of $all("[data-dismiss]")) cancel.onclick = () => cancel.closest("dialog").close();


function library() {
  $("importError").textContent = "";
  $("patterns").replaceChildren();
  patterns.forEach(({design, done}, i) => {
    const line = document.createElement("div");
    line.className = "line";
    const button = document.createElement("button");
    button.className = "entry";
    button.innerHTML = '<b></b><span></span>';
    button.firstChild.textContent = design.name;
    button.lastChild.textContent = `${i ? "" : "Open · "}${done} of ${amount(total(design), "row")} woven`;
    button.onclick = () => choose(i);
    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + design.name);
    remove.onclick = () => confirmChange(`Delete ${design.name}?`, "This removes the pattern and its weaving progress from this device.", "Delete", () => {
      patterns.splice(i, 1);
      if (i === 0) openPattern();
      save();
      library();
    });
    line.append(button, remove);
    $("patterns").append(line);
  });
  if (!patterns.length) $("patterns").textContent = "No saved patterns.";
}
$("library").onclick = () => {
  library();
  $("catalog").showModal();
};
$("retry").onclick = save;
$("export").onclick = () => $("transfer").showModal();

$("downloadFile").onclick = () => {
  const { design, done, weaving, selected, symbols, jumpFrom } = active();
  const content = JSON.stringify({design, done, weaving, selected, symbols, jumpFrom}, null, 2);
  const file = new Blob([content], {type: "application/json"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = work.name + ".loomlet.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};

const validText = (value, length) => typeof value === "string" && value.trim() && value.length <= length && !/[\r\n]/.test(value);
const inRange = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
function fromFile(data) {
  const { design, done, weaving, symbols, selected, jumpFrom } = data;
  const { name, rows, palette, repeats } = design;
  if (!validText(name, 50) || !inRange(repeats, 1, 40)
    || !Array.isArray(rows) || !inRange(rows.length, 1, 32) || !inRange(rows[0].length, 1, 15)
    || !rows.every(row => Array.isArray(row) && row.length === rows[0].length && row.every(c => inRange(c, 0, 5)))
    || !Array.isArray(palette) || palette.length !== 6
    || !palette.every(p => Array.isArray(p) && p.length === 2 && validText(p[0], 28) &&
        typeof p[1] === "string" && /^#[0-9a-f]{6}$/i.test(p[1]))
    || (jumpFrom !== undefined && !inRange(jumpFrom, 0, total(design)))
    || !inRange(done, 0, total(design)) || !inRange(selected, 0, 5)
    || typeof weaving !== "boolean" || typeof symbols !== "boolean") throw Error("Invalid pattern");
  return { ...project({name, rows, repeats, palette}), done, weaving, symbols, selected, jumpFrom };
}
$("starter").open = false;
$("starter").ontoggle = () => {
  if ($("starter").open) $("starter").scrollIntoView({ block: "nearest" });
};
$("tryCheck").hidden = location.protocol === "file:";
$("tryCheck").onclick = async () => {
  try {
    const response = await fetch($("checkFile").href);
    const pattern = fromFile(await response.json());
    if (!$("catalog").open) return;
    patterns.unshift(pattern);
    choose(0);
  } catch {
    $("importError").textContent = "Couldn’t load the sample. Reopen Patterns when connected.";
  }
};
$("openEmpty").onclick = $("import").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  $("file").value = "";
  let imported;
  try {
    imported = fromFile(JSON.parse(await file.text()));
  } catch {
    if (!$("catalog").open) $("library").click();
    $("importError").textContent = "Couldn’t read this file. Choose a Loomlet .json pattern.";
    return;
  }
  patterns.unshift(imported);
  choose(0);
};

function printChart() {
  const target = $("paper");
  target.innerHTML = "<h1></h1><p></p><div></div><table><caption>One repeat · Read each row left to right</caption><tbody></tbody></table>";
  target.querySelector("h1").textContent = work.name;
  target.querySelector("p").textContent = `${work.rows[0].length} wide · ${amount(work.rows.length, "row")} × ${amount(work.repeats, "repeat")} · ${amount(total(work), "row")} · ${active().done} woven`;
  const cells = work.rows.flat();
  work.palette.forEach(([label], i) => {
    const count = cells.filter(c => c === i).length * work.repeats;
    if (!count) return;
    const item = document.createElement("p");
    item.innerHTML = '<i class="gem"></i> <span></span>';
    swatch(item.firstChild, i);
    item.lastChild.textContent = `${letters[i]} · ${label} × ${count}`;
    target.querySelector("div").append(item);
  });
  const body = target.querySelector("tbody");
  work.rows.forEach((row, r) => {
    const line = body.insertRow();
    line.innerHTML = `<th scope="row">${r+1}</th>`;
    for (const i of row) {
      const cell = line.insertCell();
      cell.innerHTML = `<span>${letters[i]}</span>`;
      swatch(cell, i);
    }
  });
}
window.addEventListener("beforeprint", () => { if (work) printChart(); });
$("print").onclick = () => {
  $("transfer").close();
  window.print();
};
load();
window.addEventListener("storage", synchronize);
window.addEventListener("pageshow", synchronize);
// A reload can interrupt a queued write. Resume it under the same lock.
window.addEventListener("pagehide", () => {
  if (pending) sessionStorage.setItem(key, JSON.stringify({ stored, patterns }));
});
window.addEventListener("focus", synchronize);
document.addEventListener("visibilitychange", synchronize);
for (const dialog of $all("dialog")) dialog.addEventListener("close", synchronize);
if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {
    error("Couldn’t save the app for offline use. Reopen this page when connected.");
  });
}
