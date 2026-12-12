const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const hexPattern = /^#?([a-f\d]{6})$/i;

export function verdict(pass, count) {
  const word = pass ? "Pass" : "Fail";
  const label = count === undefined ? word : `${count} ${word.toLowerCase()}`;
  return `<span class="${pass ? 'pass' : 'fail'}">${icon(pass ? 'check' : 'cross')}${label}</span>`;
}

export function readableRatio(value) {
  const rounded = value.toFixed(2);
  // Preserve the distinction between a near miss and a passing score.
  if (value < 4.5 && rounded === "4.50") {
    const truncated = Math.floor(value * 1000) / 1000;
    return truncated.toFixed(3) + ":1";
  }
  return rounded + ":1";
}

function color(hex) {
  return new Color(hex.slice(1).match(/../g).map(channel => parseInt(channel, 16)));
}

export async function mountPalette({choose, changed}) {
  const palette = await (await fetch("palette.json")).json();
  const {project, text, surfaces} = palette;
  const storageKey = `contrast-ratio:${project}`;
  const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
  const entries = [...text, ...surfaces];
  for (const entry of entries) {
    if (saved[entry.id]) entry.hex = saved[entry.id];
  }
  $("#project").textContent = project + " palette";

  let selected = {};
  const headers = new Map();
  const cells = [];
  const dialog = $("dialog");
  const field = $("#hex");
  let editing;

  function validate() {
    const digits = field.value.trim().match(hexPattern)?.[1];
    const hex = digits ? "#" + digits.toUpperCase() : "";
    field.setAttribute("aria-invalid", !hex);
    $("#hexError").textContent = hex ? "" : "Use six hex digits, like #193745.";
    $("#draftSwatch").style.backgroundColor = hex || editing.hex;
    return hex;
  }

  function edit(entry, isText) {
    editing = entry;
    $("#editTitle").textContent = "Edit " + entry.name;
    $("#editHint").textContent = isText ? "Updates this text color on all three surfaces." : "Updates this surface for all three text colors.";
    field.value = entry.hex;
    validate();
    dialog.showModal();
    field.select();
  }

  field.oninput = validate;
  $("#cancel").onclick = () => dialog.close();
  $("form").onsubmit = event => {
    event.preventDefault();
    const hex = validate();
    if (!hex) {
      field.focus();
      return;
    }
    editing.hex = hex;
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(entries.map(c => [c.id, c.hex]))));
    dialog.close();
    render();
    changed(selected.text, selected.surface);
    $("#paletteStatus").textContent = `${editing.name} saved as ${hex}.`;
  };

  function header(row, entry, isText) {
    const th = document.createElement("th");
    th.scope = isText ? "row" : "col";
    const button = document.createElement("button");
    button.className = "edit";
    button.innerHTML = `<span class="dot"></span><span>${entry.name}<small></small></span>${icon("pencil")}`;
    button.onclick = () => edit(entry, isText);
    headers.set(entry, button);
    th.append(button);
    row.append(th);
  }

  for (const surface of surfaces) header($("#surfaces"), surface, false);
  for (const ink of text) {
    const row = $("tbody").insertRow();
    header(row, ink, true);
    for (const surface of surfaces) {
      const button = document.createElement("button");
      button.className = "pair";
      button.innerHTML = '<span class="sample" aria-hidden="true">Aa</span><span class="reading"></span>';
      button.onclick = () => {
        selected = {text:ink, surface};
        choose(ink, surface);
      };
      row.insertCell().append(button);
      cells.push({ink, surface, button});
    }
  }

  function results() {
    return cells.map(({ink, surface}) => {
      const ratio = color(surface.hex).contrast(color(ink.hex)).ratio;
      return {textId:ink.id, surfaceId:surface.id, ratio, pass:ratio >= 4.5};
    });
  }

  function render() {
    for (const [entry, button] of headers) {
      button.querySelector(".dot").style.backgroundColor = entry.hex;
      button.querySelector("small").textContent = entry.hex;
      const type = text.includes(entry) ? "text color" : "surface";
      button.setAttribute("aria-label", `Edit ${entry.name} ${type} ${entry.hex}`);
    }
    const scores = results();
    const passed = scores.filter(record => record.pass).length;
    $("#summary").innerHTML = verdict(true, passed) + verdict(false, scores.length - passed);
    cells.forEach(({ink, surface, button}, i) => {
      const {pass, ratio} = scores[i];
      button.style.backgroundColor = surface.hex;
      button.querySelector(".sample").style.color = ink.hex;
      button.querySelector(".reading").innerHTML = `<b>${readableRatio(ratio)}</b>${verdict(pass)}`;
      button.classList.toggle("backed", color(surface.hex).luminance < .66);
      button.setAttribute("aria-label", `Open ${ink.name} on ${surface.name} in calculator, ${readableRatio(ratio)}, ${pass ? 'Pass' : 'Fail'}`);
      button.title = `${ink.name} on ${surface.name} · ${ratio}:1`;
    });
  }

  function match(ink, paper) {
    // Keep the chosen identity when two palette entries use the same hex.
    const find = (previous, entries, value) => {
      const matches = item => item.hex.toLowerCase() === value.toLowerCase();
      return previous && matches(previous) ? previous : entries.find(matches);
    };
    selected = {
      text: find(selected.text, text, ink),
      surface: find(selected.surface, surfaces, paper)
    };
    for (const {button, ink, surface} of cells) {
      button.setAttribute("aria-pressed", ink === selected.text && surface === selected.surface);
    }
    return selected;
  }

  $("#download").onclick = () => {
    const file = new Blob([JSON.stringify({...palette, results:results()}, null, 2)], {type:"application/json"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = project + "-contrast.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  render();
  $("#download").disabled = false;
  return {text, surfaces, match};
}
