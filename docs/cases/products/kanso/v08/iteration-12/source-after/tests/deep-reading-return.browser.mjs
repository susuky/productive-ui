import assert from "node:assert/strict";
import {mkdtemp,mkdir,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {chromium,expect} from "@playwright/test";
import {startKanso} from "../server/index.mjs";

delete process.env.KANSO_ACCESS_TOKEN;
const output=resolve(process.env.KANSO_EVIDENCE_DIR||"artifacts/deep-reading-return");
await mkdir(output,{recursive:true});
const dataDir=await mkdtemp(join(tmpdir(),"kanso-semantic-return-"));
const app=await startKanso({dataDir,host:"127.0.0.1",port:0,previewPort:0,seed:false});
const paragraph="同時比較港內與外海的讀數，記下風速、降雨與測量時間。把觀測條件放在數據旁邊，才能重現每一個判斷。 ".repeat(5);
const blocks=[{id:"intro",type:"paragraph",content:"記錄觀察條件，從同一段文字繼續推理。"}];
for(let i=1;i<=45;i++)blocks.push({id:"heading-"+i,type:"heading",props:{level:2},content:"觀測 "+String(i).padStart(2,"0")},{id:"text-"+i,type:"paragraph",content:paragraph});
const note=app.ctx.createNote({id:"semantic-reading-note",title:"長文的語意閱讀位置",kind:"document",favorite:true,content:{blocks}});
const database=app.ctx.createNote({id:"semantic-reading-source",title:"閱讀清單",kind:"database",content:{properties:[{id:"title",name:"名稱",type:"title"}],rows:[{id:"row-1",noteId:note.id,title:note.title}],views:[{id:"table",name:"全部",type:"table"}]}});
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:1440,height:900},locale:"zh-TW",serviceWorkers:"block"});
const errors=[],results=[],started=performance.now(),marker="返回補記：先校正測站，再比較相同時間窗。";
page.on("pageerror",e=>errors.push(e.message));
page.setDefaultTimeout(12000);
const editor=()=>page.getByRole("textbox",{name:"筆記內容",exact:true});
const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
async function assertVisible(name,text=marker){
 const read=()=>page.getByText(text,{exact:true}).first().evaluate(el=>{
  const workspace=el.closest(".note-workspace"),r=el.getBoundingClientRect(),w=workspace.getBoundingClientRect();
  const toolbar=workspace.querySelector(".editor-toolbar")?.getBoundingClientRect();
  const top=Math.max(w.top,toolbar?.bottom||w.top),x=Math.min(r.right-2,r.left+Math.min(r.width/2,100)),y=(r.top+r.bottom)/2;
  const hit=document.elementFromPoint(x,y);
  return {text:el.textContent,top:r.top,bottom:r.bottom,workingTop:top,workingBottom:w.bottom,scrollTop:workspace.scrollTop,savedAnchor:localStorage.getItem("kanso-scroll-semantic-reading-note-block"),visible:r.top>=top-1&&r.bottom<=w.bottom+1&&!!hit&&(el.contains(hit)||hit.contains(el))};
 });
 const start=performance.now(),initial=await read();let value=initial;
 try {
  await expect.poll(async()=>{value=await read();return value.visible;},{timeout:5000,message:name+" must show the same semantic paragraph in the usable reading area"}).toBe(true);
 } finally {
  results.push({name,...value,initial,readyAfterMs:performance.now()-start});
  await page.screenshot({path:join(output,name+".png")});
 }
}
try{
 await page.goto("http://127.0.0.1:"+app.port+"/?view=home");
 await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy","false");
 await page.locator('[data-desk-note="'+note.id+'"]').click();
 await expect(editor()).toContainText("觀測 45");
 await page.getByRole("button",{name:"章節",exact:true}).click();
 await page.getByRole("button",{name:"觀測 35",exact:true}).click();
 await page.getByRole("heading",{name:"觀測 35",exact:true}).click();
 await page.keyboard.press("End");await page.keyboard.press("Enter");await page.keyboard.type(marker);
 await expect.poll(()=>JSON.stringify(app.ctx.getNote(note.id).content).includes(marker)).toBe(true);
 await assertVisible("edited-chapter-35");
 await page.getByRole("navigation",{name:"頁面路徑",exact:true}).getByRole("button",{name:database.title,exact:true}).click();
 await expect(page.locator(".database-editor").first()).toBeVisible();
 await page.getByRole("button",{name:"上一頁",exact:true}).click();
 await expect(editor()).toContainText(marker);await settle();
 await assertVisible("app-back");
 await page.goForward();await expect(page.locator(".database-editor").first()).toBeVisible();
 await page.goBack();await expect(editor()).toContainText(marker);await settle();
 await assertVisible("browser-back");
 for(const viewport of [{width:390,height:640},{width:320,height:568},{width:390,height:360}]){
  await page.setViewportSize({width:1440,height:900});await settle();
  await page.getByRole("navigation",{name:"頁面路徑",exact:true}).getByRole("button",{name:database.title,exact:true}).click();
  await expect(page.locator(".database-editor").first()).toBeVisible();
  await page.setViewportSize(viewport);await page.goBack();await expect(editor()).toContainText(marker);await settle();
  const size=viewport.width+"x"+viewport.height;
  await assertVisible("return-"+size);
  await page.reload();await expect(editor()).toContainText(marker);await settle();
  await assertVisible("reload-"+size);
 }
 await page.setViewportSize({width:1440,height:900});await settle();
 await page.getByRole("button",{name:"章節",exact:true}).click();
 await page.getByRole("button",{name:"觀測 18",exact:true}).click();
 await page.getByRole("button",{name:"關閉面板",exact:true}).click();await settle();
 await assertVisible("reading-chapter-18","觀測 18");
 await page.getByRole("navigation",{name:"頁面路徑",exact:true}).getByRole("button",{name:database.title,exact:true}).click();
 await expect(page.locator(".database-editor").first()).toBeVisible();
 await page.getByRole("button",{name:"上一頁",exact:true}).click();
 await expect(editor()).toContainText(marker);await settle();
 await assertVisible("reading-chapter-18-return","觀測 18");
 assert.deepEqual(errors,[]);
}catch(error){
 results.push({failure:String(error.stack||error)});
 await page.screenshot({path:join(output,"failure.png")}).catch(()=>{});
 process.exitCode=1;
}finally{
 await writeFile(join(output,"results.json"),JSON.stringify({elapsedMs:performance.now()-started,results,errors},null,2)+"\n");
 console.log(JSON.stringify({checks:results.filter(x=>x.visible!==undefined).length,failures:results.filter(x=>x.visible===false||x.failure),errors}));
 await browser.close();await app.close();await rm(dataDir,{recursive:true,force:true});
}
