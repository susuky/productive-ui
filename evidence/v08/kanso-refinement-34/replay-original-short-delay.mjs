import fs from "node:fs";
import path from "node:path";
export function fullDifferences(a,b) {
  const values = x => ({...x,elements:Object.fromEntries(x.elements.map(e=>[e.id,e])),elementOrder:x.elements.map(e=>e.id)});
  const out=[];
  function walk(x,y,field) {
    if(Object.is(x,y)) return;
    if(x && y && typeof x==="object" && typeof y==="object" && Array.isArray(x)===Array.isArray(y)) {
      for(const key of new Set([...Object.keys(x),...Object.keys(y)])) walk(x[key],y[key],field?field+"."+key:key);
    } else out.push({field,before:x===undefined?{absent:true}:x,after:y===undefined?{absent:true}:y});
  }
  walk(values(a),values(b),"");
  const bookkeeping=x=>/^elements\.[^.]+\.(version|versionNonce|updated)$/.test(x.field);
  return {allDifferences:out,bookkeepingDifferences:out.filter(bookkeeping),meaningfulDifferences:out.filter(x=>!bookkeeping(x))};
}
export async function run({page:p,ki,exportNative,nativeObservation,evidence,prefix}) {
  await p.getByRole("button",{name:"選擇文件類型",exact:true}).click();
  await p.locator(".new-note-menu").getByRole("button",{name:"白板",exact:true}).click();
  await p.waitForTimeout(400);
  await p.getByRole("textbox",{name:"筆記標題",exact:true}).fill(ki.canvas_title);
  await p.keyboard.press("Tab");await p.waitForTimeout(500);
  await p.locator('summary[aria-label="新增白板物件"]').click();await p.waitForTimeout(250);
  await p.getByRole("button",{name:"便條貼",exact:true}).click();await p.waitForTimeout(350);
  await p.mouse.dblclick(829,515);await p.waitForTimeout(250);
  await p.locator("textarea.excalidraw-wysiwyg").fill(ki.node_a);
  await p.keyboard.press("Escape");await p.waitForTimeout(700);
  await exportNative(p,prefix+"-first-sticky");
  await p.mouse.move(829,515);await p.mouse.down();await p.mouse.move(500,360,{steps:20});await p.mouse.up();await p.waitForTimeout(400);
  await p.locator('summary[aria-label="新增白板物件"]').click();
  await p.getByRole("button",{name:"便條貼",exact:true}).click();await p.waitForTimeout(250);
  await p.mouse.dblclick(829,515);await p.waitForTimeout(150);
  await p.locator("textarea.excalidraw-wysiwyg").fill(ki.node_b);
  await p.keyboard.press("Escape");await p.waitForTimeout(400);
  await exportNative(p,prefix+"-two-notes");
  await p.getByRole("button",{name:"展開繪圖工具",exact:true}).click();await p.waitForTimeout(250);
  await p.keyboard.press("v");
  await p.mouse.move(830,544);await p.mouse.down();await p.mouse.move(1110,380,{steps:20});await p.mouse.up();await p.waitForTimeout(250);
  await p.locator('label[title="箭頭 — A 或 5"]').click();
  await p.mouse.move(612,379);await p.mouse.down();await p.mouse.move(997,381,{steps:20});await p.mouse.up();
  await p.keyboard.press("Escape");await p.waitForTimeout(300);
  await exportNative(p,prefix+"-connected");
  await p.mouse.dblclick(805,380);await p.waitForTimeout(200);
  await p.locator("textarea.excalidraw-wysiwyg").fill(ki.link_label);
  await p.keyboard.press("Escape");await p.waitForTimeout(300);
  const observations=[await nativeObservation(p,prefix+"-label-300ms")];
  await p.getByRole("button",{name:"收合繪圖工具",exact:true}).click();await p.waitForTimeout(200);
  const before=await exportNative(p,prefix+"-before");
  observations.push(await nativeObservation(p,prefix+"-before"));
  await p.mouse.move(500,380);await p.mouse.down();await p.mouse.move(550,460,{steps:15});await p.mouse.up();await p.waitForTimeout(350);
  const moved=await exportNative(p,prefix+"-moved");
  observations.push(await nativeObservation(p,prefix+"-moved"));
  await p.screenshot({path:path.join(evidence,prefix+"-moved.png")});
  await p.mouse.click(1330,760);await p.keyboard.press("Control+z");await p.waitForTimeout(350);
  const undone=await exportNative(p,prefix+"-undone");
  observations.push(await nativeObservation(p,prefix+"-undone"));
  await p.screenshot({path:path.join(evidence,prefix+"-undone.png")});
  await p.mouse.click(1330,760);await p.keyboard.press("Control+Shift+z");await p.waitForTimeout(350);
  const redone=await exportNative(p,prefix+"-redone");
  observations.push(await nativeObservation(p,prefix+"-redone"));
  const comparisons={undo:fullDifferences(before,undone),redo:fullDifferences(moved,redone)};
  fs.writeFileSync(path.join(evidence,prefix+"-complete-comparison.json"),JSON.stringify({url:p.url(),observations,comparisons},null,2));
  return {url:p.url(),observations,undoMeaningful:comparisons.undo.meaningfulDifferences,redoMeaningful:comparisons.redo.meaningfulDifferences};
}
