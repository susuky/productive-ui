const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const panelStyle = "box-sizing:border-box;max-width:100%;margin:1.25rem 0;padding:1.25rem;border:1px solid #a8b5ab;border-radius:12px;line-height:1.6;color:inherit;background:transparent;overflow-wrap:anywhere";
const buttonStyle = "font:inherit;color:inherit;background:transparent;border:1px solid #8c9d90;border-radius:6px;padding:.5rem .9rem;min-height:44px;cursor:pointer";
const textStyle = "white-space:pre-wrap;margin:0 0 1rem;font:inherit;font-weight:600";
const cardStyle = "min-width:0;border:1px solid #b5c1b9;border-radius:8px;padding:1rem";
const bodyStyle = "white-space:pre-wrap;margin:.5rem 0 0";
const gridStyle = "display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.8rem";
const builtInKinds = ["choice", "recall", "range", "tree", "graph", "shared", "tabs", "compare"];

export function defaultWidget(kind = "choice") {
  if (kind === "recall") return { kind, prompt: "什麼是主動回想？", answer: "闔上筆記，用自己的話重建剛才學到的內容。" };
  if (kind === "range") return { kind, label: "水量", min: 0, max: 10, step: 1, value: 2, unit: "杯", multiplier: 250, resultUnit: "毫升" };
  if (kind === "tree") return { kind, title: "樹狀清單", items: [
    { id: "item-1", parent: null, label: "主題", body: "在這裡寫下主題的說明。" },
    { id: "item-2", parent: "item-1", label: "子主題", body: "在這裡寫下子主題的說明。" },
  ] };
  if (kind === "graph") return { kind, title: "關聯圖", nodes: [
    { id: "node-1", label: "主題一", body: "在這裡寫下第一個主題。" },
    { id: "node-2", label: "主題二", body: "在這裡寫下第二個主題。" },
  ], edges: [{ id: "edge-1", from: "node-1", to: "node-2", label: "相關" }] };
  if (kind === "shared") return { kind, title: "共用文字", text: "修改這段文字，下面的引用會一起更新。", copies: [
    { id: "copy-1", label: "引用一" }, { id: "copy-2", label: "引用二" },
  ] };
  if (kind === "tabs") return { kind, title: "分頁內容", tabs: [
    { id: "tab-1", label: "內容一", body: "在這裡寫下第一頁的內容。", panes: [] },
    { id: "tab-2", label: "內容二", body: "在這裡寫下第二頁的內容。", panes: [] },
  ] };
  if (kind === "compare") return { kind, label: "數值比較", min: 100, max: 1000, step: 10, value: 500, unit: "", results: [
    { id: "result-1", label: "方案一", operation: "subtract", value: 100, unit: "", percent: true },
    { id: "result-2", label: "方案二", operation: "subtract", value: 200, unit: "", percent: true },
  ] };
  return { kind: "choice", prompt: "哪個方法更能檢查自己是否學會？", options: ["再看一次筆記", "闔上筆記，試著回答"], answer: 1, feedback: ["", ""] };
}

const text = value => typeof value === "string";
const filled = value => text(value) && Boolean(value.trim());
const identified = rows => Array.isArray(rows) && rows.length > 0 && rows.every(row => row && filled(row.id) && filled(row.label)) && new Set(rows.map(row => row.id)).size === rows.length;

export function validateWidget(config) {
  if (!config || !builtInKinds.includes(config.kind)) return "請選擇互動種類。";
  if (["tree", "graph", "shared", "tabs"].includes(config.kind) && !filled(config.title)) return "請填寫名稱。";
  if (config.kind === "tree") {
    if (!identified(config.items) || config.items.some(item => !text(item.body))) return "請為每個項目填寫名稱。";
    const byId = new Map(config.items.map(item => [item.id, item]));
    for (const item of config.items) {
      const seen = new Set([item.id]);
      let parent = item.parent;
      while (parent) {
        if (!byId.has(parent) || seen.has(parent)) return "請選擇有效的上層項目。";
        seen.add(parent);
        parent = byId.get(parent).parent;
      }
    }
    return "";
  }
  if (config.kind === "graph") {
    if (!identified(config.nodes) || config.nodes.some(node => !text(node.body))) return "請為每個節點填寫名稱。";
    const ids = new Set(config.nodes.map(node => node.id));
    if (!Array.isArray(config.edges) || config.edges.some(edge => !edge || !filled(edge.id) || !filled(edge.label) || !ids.has(edge.from) || !ids.has(edge.to) || edge.from === edge.to)) return "請填寫關係，並選擇兩個不同的節點。";
    return "";
  }
  if (config.kind === "shared") {
    if (!text(config.text)) return "請填寫共用文字。";
    return identified(config.copies) ? "" : "請為每份引用填寫名稱。";
  }
  if (config.kind === "tabs") {
    if (!identified(config.tabs)) return "請為每個分頁填寫名稱。";
    for (const tab of config.tabs) {
      if (!text(tab.body) || !Array.isArray(tab.panes)) return "請填寫分頁內容。";
      if (tab.panes.length && (!identified(tab.panes) || tab.panes.some(pane => !text(pane.body)))) return "請為每個欄位填寫名稱。";
      if (tab.panes.some(pane => pane.weight != null && (!Number.isFinite(pane.weight) || pane.weight <= 0 || pane.weight > 100))) return "欄位寬度比例須大於 0，且不超過 100。";
    }
    return "";
  }
  if (config.kind === "range" || config.kind === "compare") {
    if (!filled(config.label)) return "請填寫滑桿名稱。";
    if (![config.min, config.max, config.step, config.value].every(Number.isFinite)) return "請填寫有效數字。";
    if (config.max <= config.min) return "最大值要大於最小值。";
    if (config.step <= 0) return "每次增減要大於 0。";
    if (config.value < config.min || config.value > config.max) return "起始值要在最小值與最大值之間。";
    if (!text(config.unit)) return "請填寫單位。";
    if (config.kind === "compare") {
      if (!identified(config.results)) return "請為每個結果填寫名稱。";
      if (config.results.some(result => !["add", "subtract", "multiply", "divide"].includes(result.operation) || !Number.isFinite(result.value) || !text(result.unit) || typeof result.percent !== "boolean")) return "請填寫計算方式和有效數字。";
      if (config.results.some(result => result.operation === "divide" && result.value === 0)) return "除數不能是 0。";
      return "";
    }
    if (!Number.isFinite(config.multiplier)) return "請填寫有效數字。";
    return text(config.resultUnit) ? "" : "請填寫單位。";
  }
  if (!filled(config.prompt)) return "請填寫題目。";
  if (config.kind === "recall") return filled(config.answer) ? "" : "請填寫答案。";
  if (!Array.isArray(config.options) || config.options.length < 2 || config.options.some(value => !filled(value))) return "請填寫至少兩個選項。";
  if (!Number.isInteger(config.answer) || config.answer < 0 || config.answer >= config.options.length) return "請選擇正確答案。";
  if (!Array.isArray(config.feedback) || config.feedback.some(value => !text(value))) return "請填寫有效的解析。";
  return "";
}

export function readWidget(attrs) {
  if (!attrs?.["data-kanso-widget-config"]) return null;
  try {
    const config = JSON.parse(attrs["data-kanso-widget-config"]);
    return config.kind === attrs["data-kanso-widget"] && !validateWidget(config) ? config : null;
  } catch { return null; }
}

// Keep the author's markup around a field, including inline formatting and IDs.
function updateFieldText(element, before, after) {
  if (!element || before === after) return;
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const previous = String(before), next = String(after);
  const text = nodes.map(node => node.data).join("");
  const start = text.indexOf(previous);
  if (start < 0 || !nodes.length) {
    const field = nodes.find(node => node.data.trim());
    if (field) field.data = next;
    else element.prepend(next);
    return;
  }

  let prefix = 0, suffix = 0;
  while (prefix < previous.length && prefix < next.length && previous[prefix] === next[prefix]) prefix++;
  while (suffix < previous.length - prefix && suffix < next.length - prefix && previous.at(-suffix - 1) === next.at(-suffix - 1)) suffix++;
  const from = start + prefix, to = start + previous.length - suffix;
  const insert = next.slice(prefix, next.length - suffix);
  let position = 0, inserted = false;
  for (const node of nodes) {
    const end = position + node.length;
    if (!inserted && from === to && from === start + previous.length && position < from && end === from) {
      node.appendData(insert);
      return;
    }
    if (from < end && to >= position && (to > position || from === to)) {
      const offset = Math.max(0, from - position);
      node.replaceData(offset, Math.min(end, to) - position - offset, inserted ? "" : insert);
      inserted = true;
    }
    position = end;
  }
  if (!inserted) nodes.at(-1).appendData(insert);
}

function copyAttributes(target, rendered, names) {
  for (const name of names) target.setAttribute(name, rendered.getAttribute(name));
}
const rangeResult = config => Number((config.value * config.multiplier).toPrecision(12));

export function updateWidgetElement(element, rendered, optionSources) {
  const field = "data-kanso-widget-config";
  const before = JSON.parse(element.getAttribute(field));
  const after = JSON.parse(rendered.getAttribute(field));
  if (before.kind !== after.kind) throw new Error("請重新選取要修改的互動。");
  element.setAttribute(field, rendered.getAttribute(field));
  if (["tree", "graph", "shared", "tabs", "compare"].includes(after.kind)) {
    element.replaceChildren(...rendered.childNodes);
    return;
  }
  if (after.kind === "range") {
    const slider = element.querySelector("[data-widget-slider]");
    const value = element.querySelector("[data-widget-value]");
    const result = element.querySelector("[data-widget-result]");
    updateFieldText(slider.closest("label"), before.label, after.label);
    copyAttributes(slider, rendered.querySelector("[data-widget-slider]"), ["min", "max", "step", "value", "data-multiplier"]);
    updateFieldText(value, before.value, after.value);
    updateFieldText(value.nextElementSibling, before.unit, after.unit);
    updateFieldText(result.previousElementSibling, "× " + before.multiplier + " =", "× " + after.multiplier + " =");
    updateFieldText(result, rangeResult(before), rangeResult(after));
    updateFieldText(result.nextElementSibling, before.resultUnit, after.resultUnit);
    return;
  }

  const prompt = element.querySelector("[data-widget-prompt]");
  updateFieldText(prompt, before.prompt, after.prompt);
  if (after.kind === "recall") {
    updateFieldText(element.querySelector("[data-widget-answer]"), before.answer, after.answer);
    return;
  }
  const option = 'fieldset input[type="radio"][data-correct][data-feedback]';
  const radios = [...element.querySelectorAll(option)];
  const nextRadios = [...rendered.querySelectorAll(option)];
  const group = radios[0];
  const retained = new Set(optionSources);
  let previousRow = prompt;
  for (const [index, nextRadio] of nextRadios.entries()) {
    const origin = optionSources[index], radio = origin == null ? null : radios[origin];
    if (radio) {
      copyAttributes(radio, nextRadio, ["value", "data-correct", "data-feedback"]);
      previousRow = radio.closest("label");
      updateFieldText(previousRow, before.options[origin], after.options[index]);
    } else {
      const row = nextRadio.closest("label");
      if (group) for (const attr of ["name", "form"]) {
        if (group.hasAttribute(attr)) nextRadio.setAttribute(attr, group.getAttribute(attr));
        else nextRadio.removeAttribute(attr);
      }
      previousRow.after(row);
      previousRow = row;
    }
  }
  radios.forEach((radio, index) => { if (!retained.has(index)) radio.closest("label").remove(); });
}

function renderTree(config) {
  const select = "const widget=this.closest('[data-kanso-widget]');widget.querySelector('[data-tree-title]').textContent=this.dataset.label;widget.querySelector('[data-tree-body]').textContent=this.dataset.body;widget.querySelectorAll('[data-tree-item]').forEach(item=>item.setAttribute('aria-current',item===this?'true':'false'));";
  const itemMarkup = (parent) => config.items.filter(item => (item.parent || null) === parent).map(item => {
    const attrs = ' data-tree-item data-label="' + escape(item.label) + '" data-body="' + escape(item.body) + '" onclick="' + escape(select) + '" aria-current="' + (item.id === config.items[0].id) + '"';
    const children = itemMarkup(item.id);
    return children ? '<li><details open><summary' + attrs + ' style="cursor:pointer;min-height:44px;padding:.4rem 0;box-sizing:border-box">' + escape(item.label) + '</summary><ul style="list-style:none;padding-left:1.15rem;margin:0;border-left:1px solid #b5c1b9">' + children + '</ul></details></li>' :
      '<li><button type="button"' + attrs + ' style="' + buttonStyle + ';text-align:start;width:100%;border:0;padding:.4rem .5rem">' + escape(item.label) + '</button></li>';
  }).join("");
  const first = config.items[0];
  return '<h3 style="' + textStyle + '">' + escape(config.title) + '</h3><div style="' + gridStyle + '"><ul aria-label="' + escape(config.title) + '" style="list-style:none;padding:0;margin:0">' + itemMarkup(null) + '</ul><div style="' + cardStyle + '" aria-live="polite"><strong data-tree-title>' + escape(first.label) + '</strong><p data-tree-body style="' + bodyStyle + '">' + escape(first.body) + '</p></div></div>';
}

function renderGraph(config) {
  const cols = config.nodes.length <= 4 ? 2 : 3;
  const width = cols * 220, height = Math.ceil(config.nodes.length / cols) * 140;
  const positions = new Map(config.nodes.map((node, index) => [node.id, { x: 110 + (index % cols) * 220, y: 70 + Math.floor(index / cols) * 140 }]));
  const select = "const widget=this.closest('[data-kanso-widget]');widget.querySelectorAll('[data-graph-node]').forEach(item=>{const active=item===this;item.setAttribute('aria-pressed',String(active));item.style.background=active?'#e3eee7':'#f8faf8';});widget.querySelectorAll('[data-graph-edge]').forEach(edge=>edge.style.opacity=edge.dataset.from===this.dataset.id||edge.dataset.to===this.dataset.id?'1':'.35');widget.querySelectorAll('[data-graph-edge-label]').forEach(edge=>edge.hidden=edge.dataset.from!==this.dataset.id&&edge.dataset.to!==this.dataset.id);widget.querySelector('[data-graph-title]').textContent=this.dataset.label;widget.querySelector('[data-graph-body]').textContent=this.dataset.body;widget.querySelector('[data-graph-relations]').textContent=this.dataset.relations;";
  const related = id => config.edges.filter(edge => edge.from === id || edge.to === id).map(edge => config.nodes.find(node => node.id === edge.from).label + " → " + edge.label + " → " + config.nodes.find(node => node.id === edge.to).label).join("\n");
  const first = config.nodes[0];
  const lines = config.edges.map(edge => {
    const a = positions.get(edge.from), b = positions.get(edge.to);
    const length = Math.hypot(b.x-a.x, b.y-a.y), dx = (b.x-a.x)/length, dy = (b.y-a.y)/length;
    const gap = Math.abs(dx) > .9 ? 92 : 42;
    const start = { x:a.x+dx*gap,y:a.y+dy*gap }, end = { x:b.x-dx*gap,y:b.y-dy*gap };
    const tip = end.x + "," + end.y + " " + (end.x-dx*10-dy*5) + "," + (end.y-dy*10+dx*5) + " " + (end.x-dx*10+dy*5) + "," + (end.y-dy*10-dx*5);
    return '<g data-graph-edge data-from="' + escape(edge.from) + '" data-to="' + escape(edge.to) + '" style="opacity:' + (edge.from === first.id || edge.to === first.id ? 1 : .35) + '"><line x1="' + start.x + '" y1="' + start.y + '" x2="' + end.x + '" y2="' + end.y + '" stroke="#63846f" stroke-width="2" vector-effect="non-scaling-stroke"/><polygon points="' + tip + '" fill="#63846f"/></g>';
  }).join("");
  const labels = config.edges.map(edge => {
    const a = positions.get(edge.from), b = positions.get(edge.to);
    return '<span data-graph-edge-label data-from="' + escape(edge.from) + '" data-to="' + escape(edge.to) + '"' + (edge.from === first.id || edge.to === first.id ? '' : ' hidden') + ' style="position:absolute;left:' + ((a.x+b.x)/2/width*100) + '%;top:' + ((a.y+b.y)/2-23) + 'px;transform:translate(-50%,-50%);max-width:110px;font:12px/1.4 system-ui;color:#375b43;background:#fff;padding:2px 4px;text-align:center;pointer-events:none">' + escape(edge.label) + '</span>';
  }).join("");
  const nodes = config.nodes.map((node,index) => {
    const p = positions.get(node.id);
    return '<button type="button" data-graph-node data-id="' + escape(node.id) + '" data-label="' + escape(node.label) + '" data-body="' + escape(node.body) + '" data-relations="' + escape(related(node.id)) + '" aria-pressed="' + (index === 0) + '" onclick="' + escape(select) + '" style="position:absolute;left:' + (p.x/width*100) + '%;top:' + p.y + 'px;transform:translate(-50%,-50%);box-sizing:border-box;width:min(calc(100% / ' + cols + ' - 10px),180px);min-height:64px;padding:8px 4px;border:1.5px solid #759380;border-radius:9px;font:14px/1.4 system-ui;color:#263c2e;overflow-wrap:anywhere;cursor:pointer;background:' + (index===0?"#e3eee7":"#f8faf8") + '">' + escape(node.label) + '</button>';
  }).join("");
  return '<h3 style="' + textStyle + '">' + escape(config.title) + '</h3><style>[data-graph-node]:focus-visible{outline:3px solid #265d3d;outline-offset:3px}@container (max-width:480px){[data-graph-edge-label]{display:none!important}}</style><div style="container-type:inline-size;position:relative;width:100%;max-width:' + width + 'px;height:' + height + 'px;margin-inline:auto"><svg viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">' + lines + '</svg>' + labels + nodes + '</div><div style="' + cardStyle + '" aria-live="polite"><strong data-graph-title>' + escape(first.label) + '</strong><p data-graph-body style="' + bodyStyle + '">' + escape(first.body) + '</p><p data-graph-relations style="' + bodyStyle + ';font-size:.9em;opacity:.8">' + escape(related(first.id)) + '</p></div>';
}

function renderShared(config) {
  const handler = "const widget=this.closest('[data-kanso-widget]');widget.querySelectorAll('[data-shared-copy]').forEach(copy=>copy.textContent=this.value);";
  return '<h3 style="' + textStyle + '">' + escape(config.title) + '</h3><label style="display:block;font-size:.9em">共用內容<textarea aria-label="共用內容" oninput="' + escape(handler) + '" rows="3" style="display:block;box-sizing:border-box;width:100%;font:inherit;color:inherit;background:transparent;border:1px solid #8c9d90;border-radius:6px;padding:.7rem;resize:vertical;margin:.4rem 0 1rem">' + escape(config.text) + '</textarea></label><div style="' + gridStyle + '">' + config.copies.map(copy=>'<article style="' + cardStyle + '"><strong>' + escape(copy.label) + '</strong><p data-shared-copy style="' + bodyStyle + '" aria-live="polite">' + escape(config.text) + '</p></article>').join("") + '</div>';
}

function renderTabs(config) {
  const select = "const widget=this.closest('[data-kanso-widget]');const index=this.dataset.widgetTab;widget.querySelectorAll('[data-widget-tab]').forEach(tab=>{const selected=tab===this;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;tab.style.background=selected?'#e3eee7':'transparent';});widget.querySelectorAll('[data-widget-panel]').forEach(panel=>panel.hidden=panel.dataset.widgetPanel!==index);";
  const keys = "const tabs=[...this.parentElement.querySelectorAll('[data-widget-tab]')];const at=tabs.indexOf(this);const next=event.key==='ArrowRight'?(at+1)%tabs.length:event.key==='ArrowLeft'?(at+tabs.length-1)%tabs.length:event.key==='Home'?0:event.key==='End'?tabs.length-1:-1;if(next>=0){event.preventDefault();tabs[next].click();tabs[next].focus();}";
  const tabs = config.tabs.map((tab,index)=>'<button type="button" role="tab" aria-selected="' + (index===0) + '" tabindex="' + (index===0?0:-1) + '" data-widget-tab="' + index + '" onclick="' + escape(select) + '" onkeydown="' + escape(keys) + '" style="' + buttonStyle + ';background:' + (index===0?'#e3eee7':'transparent') + '">' + escape(tab.label) + '</button>').join("");
  const panels = config.tabs.map((tab,index)=>'<div role="tabpanel" aria-label="' + escape(tab.label) + '" data-widget-panel="' + index + '"' + (index===0?'':' hidden') + ' style="margin-top:1rem">' + (tab.body?'<p style="white-space:pre-wrap;margin:0 0 1rem">' + escape(tab.body) + '</p>':'') + (tab.panes.length?'<div data-widget-panes style="--kanso-pane-widths:' + tab.panes.map(pane=>'minmax(0,' + (pane.weight ?? 1) + 'fr)').join(' ') + '">' + tab.panes.map(pane=>'<article style="' + cardStyle + '"><strong>' + escape(pane.label) + '</strong><p style="' + bodyStyle + '">' + escape(pane.body) + '</p></article>').join("") + '</div>':'') + '</div>').join("");
  return '<style>[data-kanso-widget="tabs"] [data-widget-panes]{display:grid;grid-template-columns:var(--kanso-pane-widths);gap:.8rem}@media(max-width:640px){[data-kanso-widget="tabs"] [data-widget-panes]{grid-template-columns:minmax(0,1fr)}}</style><h3 style="' + textStyle + '">' + escape(config.title) + '</h3><div role="tablist" aria-label="' + escape(config.title) + '" style="display:flex;flex-wrap:wrap;gap:.5rem">' + tabs + '</div>' + panels;
}

const compute = (value, operation, operand) => operation === "add" ? value+operand : operation === "subtract" ? value-operand : operation === "multiply" ? value*operand : value/operand;
const displayNumber = value => Number(value.toPrecision(12)).toLocaleString("zh-TW",{maximumFractionDigits:4});
function renderCompare(config) {
  const handler = "const widget=this.closest('[data-kanso-widget]');const input=Number(this.value);const format=n=>Number(n.toPrecision(12)).toLocaleString('zh-TW',{maximumFractionDigits:4});widget.querySelector('[data-compare-value]').textContent=format(input);widget.querySelectorAll('[data-compare-result]').forEach(row=>{const operand=Number(row.dataset.operand),operation=row.dataset.operation;const result=operation==='add'?input+operand:operation==='subtract'?input-operand:operation==='multiply'?input*operand:input/operand;row.querySelector('output').textContent=format(result);const percent=row.querySelector('[data-compare-percent]');if(percent){percent.textContent=input===0?'—':(result/input*100).toLocaleString('zh-TW',{maximumFractionDigits:1})+'%';row.querySelector('meter').value=input===0?0:Math.max(0,Math.min(100,result/input*100));}});";
  const results=config.results.map(result=>{
    const value=compute(config.value,result.operation,result.value);
    const percent=config.value===0?0:value/config.value*100;
    return '<article data-compare-result data-operation="' + result.operation + '" data-operand="' + result.value + '" style="' + cardStyle + '"><strong>' + escape(result.label) + '</strong><div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:.4rem;margin:.6rem 0"><output style="font-size:1.45em;font-weight:650" aria-label="' + escape(result.label) + '結果" aria-live="polite">' + displayNumber(value) + '</output><span>' + escape(result.unit) + '</span>' + (result.percent?'<span data-compare-percent style="margin-left:auto;font-size:.9em">' + (config.value===0?'—':percent.toLocaleString("zh-TW",{maximumFractionDigits:1})+'%') + '</span>':'') + '</div>' + (result.percent?'<meter aria-label="' + escape(result.label) + '佔比" min="0" max="100" value="' + Math.max(0,Math.min(100,percent)) + '" style="width:100%;height:14px;accent-color:#426e52"></meter>':'') + '</article>';
  }).join("");
  return '<label style="display:block;font-weight:600">' + escape(config.label) + '<span style="float:right"><output data-compare-value>' + displayNumber(config.value) + '</output> ' + escape(config.unit) + '</span><input data-compare-slider type="range" aria-label="' + escape(config.label) + '" min="' + config.min + '" max="' + config.max + '" step="' + config.step + '" value="' + config.value + '" oninput="' + escape(handler) + '" style="display:block;width:100%;margin:1rem 0;min-height:44px;accent-color:#426e52"></label><div style="' + gridStyle + '">' + results + '</div>';
}

export function renderWidget(config) {
  const error = validateWidget(config);
  if (error) throw new Error(error);
  const metadata = ' data-kanso-widget="' + config.kind + '" data-kanso-widget-config="' + escape(JSON.stringify(config)) + '"';
  const open = '<section' + metadata + ' style="' + panelStyle + '">';
  const renderers = { tree: renderTree, graph: renderGraph, shared: renderShared, tabs: renderTabs, compare: renderCompare };
  if (renderers[config.kind]) return open + renderers[config.kind](config) + '</section>';
  if (config.kind === "recall") {
    return open + '<h3 data-widget-prompt style="' + textStyle + '">' + escape(config.prompt) + '</h3><details><summary style="cursor:pointer;min-height:44px;line-height:44px">顯示答案</summary><div data-widget-answer style="white-space:pre-wrap;padding:.75rem 0">' + escape(config.answer) + '</div></details></section>';
  }
  if (config.kind === "range") {
    const current = rangeResult(config);
    const handler = "const widget=this.closest('[data-kanso-widget]');widget.querySelector('[data-widget-value]').textContent=this.value;widget.querySelector('[data-widget-result]').textContent=Number((Number(this.value)*Number(this.dataset.multiplier)).toPrecision(12));";
    return open + '<label style="display:block;font-weight:600">' + escape(config.label) + '<input data-widget-slider type="range" min="' + config.min + '" max="' + config.max + '" step="' + config.step + '" value="' + config.value + '" data-multiplier="' + config.multiplier + '" oninput="' + escape(handler) + '" style="display:block;width:100%;margin:1rem 0;min-height:44px;accent-color:#426e52"></label><div style="display:flex;flex-wrap:wrap;gap:.4rem;align-items:baseline"><output data-widget-value>' + config.value + '</output><span>' + escape(config.unit) + '</span><span aria-hidden="true">× ' + config.multiplier + ' =</span><output data-widget-result aria-live="polite">' + current + '</output><span>' + escape(config.resultUnit) + '</span></div></section>';
  }
  const submit = "event.preventDefault();const choice=this.querySelector('input:checked');if(!choice)return;const result=this.querySelector('[data-widget-feedback]');result.hidden=false;result.textContent=(choice.dataset.correct==='true'?'答對了。':'再想想。')+(choice.dataset.feedback?' '+choice.dataset.feedback:'');";
  const reset = "this.querySelector('[data-widget-feedback]').hidden=true;";
  const options = config.options.map((option, index) => '<label style="display:flex;gap:.65rem;align-items:flex-start;padding:.6rem 0;cursor:pointer"><input type="radio" name="widget-answer" value="' + index + '" data-correct="' + (index === config.answer) + '" data-feedback="' + escape(config.feedback[index] || "") + '" required style="flex:0 0 auto;margin-top:.4rem;accent-color:#426e52"><span style="white-space:pre-wrap">' + escape(option) + '</span></label>').join("");
  return open + '<form onsubmit="' + escape(submit) + '" onreset="' + escape(reset) + '"><fieldset style="margin:0;padding:0;border:0;min-width:0"><legend data-widget-prompt style="' + textStyle + '">' + escape(config.prompt) + '</legend>' + options + '</fieldset><div style="display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.75rem"><button type="submit" style="' + buttonStyle + '">核對答案</button><button type="reset" style="' + buttonStyle + '">重試</button></div><p data-widget-feedback role="status" aria-live="polite" hidden style="white-space:pre-wrap;margin:.9rem 0 0"></p></form></section>';
}
