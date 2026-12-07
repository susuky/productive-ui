import { sourceTree, newBlock } from "./html-source.mjs";
import { installRenderedEvents } from "./html-rendered-events.mjs";
import { installRenderedEditing } from "./html-rendered-runtime.mjs";

export function renderedEdits(source) {
  const node = sourceTree(source).nodes.find(node => node.tag === "script" && node.attrs.id === "kanso-visual-edits");
  if (!node) return [];
  return JSON.parse(source.slice(node.openEnd, node.closeStart));
}

export function editRenderedElement(source, target, operation) {
  if (!target?.visual) throw new Error("請重新點選要修改的內容。");
  const records = renderedEdits(source);
  const supported = ["rich-text","text-range","split","text","style","image","caption","interaction-range","interaction-default","attribute","attributes","remove","move","move-up","move-down","duplicate","insert","widget","formula","tag","unlink"];
  if (!supported.includes(operation.kind)) throw new Error("請選擇要修改的內容。");
  const {generated, id, target:destinationId, destination, ...op} = operation;
  if (op.kind === "insert") { op.html = newBlock(op); delete op.block; }
  if (op.kind === "move" && !destination?.visual) throw new Error("請將內容拖到要放置的位置。");
  const record = {id:"e" + (Math.max(0, ...records.map(item => Number(item.id.slice(1)) || 0)) + 1),target:target.visual,operation:op,...(destination?.visual ? {destination:destination.visual} : {})};
  records.push(record);
  const payload = JSON.stringify(records).replaceAll("<", "\\u003c");
  const nodes = sourceTree(source).nodes;
  const data = nodes.find(node => node.tag === "script" && node.attrs.id === "kanso-visual-edits");
  const runtime = nodes.find(node => node.tag === "script" && node.attrs.id === "kanso-visual-runtime");
  const events = nodes.find(node => node.tag === "script" && node.attrs.id === "kanso-visual-events");
  const runtimeCode = "(" + installRenderedEditing.toString() + ")();";
  const changes = [];
  if (data) changes.push({from:data.openEnd,to:data.closeStart,insert:payload});
  else {
    const at = nodes.find(node => node.tag === "body")?.closeStart ?? source.length;
    changes.push({from:at,to:at,insert:'\n<script type="application/json" id="kanso-visual-edits">' + payload + '</script>\n' +
      (!runtime ? '<script id="kanso-visual-runtime">' + runtimeCode + '</script>\n' : '')});
  }
  if (runtime) changes.push({from:runtime.openEnd,to:runtime.closeStart,insert:runtimeCode});
  if (records.some(item => item.operation.kind === "duplicate")) {
    const code = "(" + installRenderedEvents.toString() + ")();";
    if (events) changes.push({from:events.openEnd,to:events.closeStart,insert:code});
    else {
      const at = nodes.find(node => node.tag === "script")?.start ?? nodes.find(node => node.tag === "body")?.openEnd ?? 0;
      changes.push({from:at,to:at,insert:'<script id="kanso-visual-events">' + code + '</script>\n'});
    }
  }
  let next = source;
  for (const change of changes.sort((a,b) => b.from - a.from)) next = next.slice(0,change.from) + change.insert + next.slice(change.to);
  // Keep a small text transaction when only the edit data changed.
  let from = 0, oldEnd = source.length, newEnd = next.length;
  while (from < oldEnd && from < newEnd && source[from] === next[from]) from++;
  while (oldEnd > from && newEnd > from && source[oldEnd - 1] === next[newEnd - 1]) { oldEnd--; newEnd--; }
  return {edit:{from,to:oldEnd,insert:next.slice(from,newEnd)},records,record};
}
