import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,rm} from "node:fs/promises";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {startKanso} from "../server/index.mjs";

test("database recommendation evidence preserves typed field values and row boundaries",async t=>{
 const dataDir=await mkdtemp(join(tmpdir(),"kanso-database-evidence-"));
 const app=await startKanso({dataDir,seed:false,port:0,previewPort:0,host:"127.0.0.1"});
 t.after(async()=>{await app.close();await rm(dataDir,{recursive:true,force:true});});
 const title="潮汐觀測：把訊號放回脈絡";
 const source=app.ctx.createNote({title,kind:"document",content:{blocks:[{type:"paragraph",content:"潮位的變化包含週期、風場與測量誤差。先比較相同時間窗，再分辨異常訊號。"}]}});
 const properties=[{id:"title",name:"名稱",type:"title"},{id:"status",name:"進度",type:"select",options:["閱讀中","待讀"]},{id:"window",name:"觀測日期",type:"date"},{id:"count",name:"重做次數",type:"number"}];
 const targets=["direct","nested"].map(shape=>{
  const fields={status:"閱讀中",window:{start:"2026-12-01",end:"2026-12-03"},count:0};
  const row={id:shape+"-row",noteId:source.id,title,...(shape==="direct"?fields:{values:fields})};
  const content={properties,rows:[{id:shape+"-other",title:"無關工作",status:"待讀"},row],views:[{id:"table",name:"全部",type:"table"}]};
  const note=app.ctx.createNote({title:shape==="direct"?"研究清單":"閱讀清單",kind:"database",content});
  return {note,content:JSON.parse(JSON.stringify(note.content))};
 });
 const response=await fetch("http://127.0.0.1:"+app.port+"/api/graph/suggestions?note="+source.id);
 assert.equal(response.status,200);
 const {nodes}=await response.json();
 for(const {note,content} of targets){
  const suggestion=nodes.find(node=>node.id===note.id);
  assert.ok(suggestion,"the actual suggestions endpoint retains the database source identity");
  assert.equal(suggestion.kind,"database");
  assert.equal(suggestion.evidence,"名稱："+title+"\n進度：閱讀中\n觀測日期：2026-12-01 → 2026-12-03\n重做次數：0");
  assert.doesNotMatch(suggestion.evidence,/\[object Object\]|無關工作/);
  assert.deepEqual(JSON.parse(app.ctx.db.prepare("SELECT content FROM notes WHERE id=?").get(note.id).content),content,"reading evidence leaves original fields and linked source IDs intact");
 }
});
