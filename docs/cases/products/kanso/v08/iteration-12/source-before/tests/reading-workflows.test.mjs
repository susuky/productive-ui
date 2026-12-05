import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unzipSync, strFromU8 } from "fflate";
import { startKanso } from "../server/index.mjs";

async function workspace(t) {
  const dataDir=await mkdtemp(join(tmpdir(),"kanso-reading-workflows-"));
  const app=await startKanso({dataDir,host:"127.0.0.1",port:0,previewPort:0,seed:false}),base="http://127.0.0.1:"+app.port;
  t.after(async()=>{await app.close();await rm(dataDir,{recursive:true,force:true});});
  async function request(route,body,method="POST"){
    const response=await fetch(base+"/api"+route,{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body||{})});
    return {status:response.status,value:response.status===204?undefined:await response.json()};
  }
  return {...app,base,request};
}

test("the first template can be authored without a source note and produces independent notes",async t=>{
  const app=await workspace(t);
  const markdown="# {{title}}\n\n日期：{{date}}\n- [ ] 整理重點";
  assert.equal((await app.request("/templates",{name:"  ",markdown})).status,400);
  const saved=await app.request("/templates",{name:"  讀書計畫  ",markdown});
  assert.equal(saved.status,201);
  assert.equal(saved.value.name,"讀書計畫");
  assert.equal(saved.value.kind,"markdown");
  assert.equal(saved.value.content.markdown,markdown);
  assert.equal(app.ctx.listNotes({}).notes.length,0);
  const first=(await app.request("/templates/"+saved.value.id+"/create",{title:"星期一"})).value;
  assert.match(first.content.markdown,/^# 星期一\n\n日期：\d{4}-\d{2}-\d{2}\n- \[ \] 整理重點$/);
  await app.ctx.updateNote(first.id,{content:{markdown:"自己的補充"}});
  const second=(await app.request("/templates/"+saved.value.id+"/create",{title:"星期二"})).value;
  assert.notEqual(first.id,second.id);
  assert.match(second.content.markdown,/^# 星期二/);
  assert.ok(second.content.markdown.includes("整理重點"));
  assert.equal(app.ctx.settings().noteTemplates[0].content.markdown,markdown);
});

test("daily notes apply templates once per valid calendar date and document templates use fresh block identities",async t=>{
  const app=await workspace(t),book=app.ctx.createNotebook({name:"Daily"});
  const source=app.ctx.createNote({title:"Daily template",kind:"markdown",tags:["journal"],content:{markdown:"# {{title}}\n{{date}} {{time}}",dailyDate:"2020-01-01",source:{provider:"obsidian"}}});
  const template=(await app.request("/templates",{noteId:source.id,name:"Morning"})).value;
  app.ctx.setSetting("dailyTemplateId",template.id);app.ctx.setSetting("dailyNotebook",book.id);
  const results=await Promise.all([app.request("/daily-notes",{date:"2028-02-29"}),app.request("/daily-notes",{date:"2028-02-29"})]);
  assert.equal(new Set(results.map(result=>result.value.id)).size,1);
  const note=results[0].value;
  assert.equal(note.notebook_id,book.id);assert.deepEqual(note.tags,["journal"]);
  assert.match(note.content.markdown,/^# 2028-02-29\n2028-02-29 \d{2}:\d{2}$/);
  assert.equal(note.content.source,undefined);
  assert.equal(note.content.dailyDate,"2028-02-29");
  assert.equal((await app.request("/daily-notes",{date:"2027-02-29"})).status,400);
  assert.equal((await app.request("/daily-notes",{date:"2026-13-01"})).status,400);
  const document=app.ctx.createNote({title:"Blocks",content:{blocks:[{id:"old-parent",type:"paragraph",content:"Parent",children:[{id:"old-child",type:"paragraph",content:"Child"}]}]}});
  const blocks=(await app.request("/templates",{noteId:document.id,name:"Blocks"})).value;
  const one=(await app.request("/templates/"+blocks.id+"/create",{})).value;
  const two=(await app.request("/templates/"+blocks.id+"/create",{})).value;
  assert.notEqual(one.content.blocks[0].id,two.content.blocks[0].id);
  assert.notEqual(one.content.blocks[0].children[0].id,two.content.blocks[0].children[0].id);
  assert.notEqual(one.content.blocks[0].id,"old-parent");
});

test("image and HTML templates retain their media after the original note is deleted",async t=>{
  const app=await workspace(t);
  const source=app.ctx.createNote({title:"Visual",kind:"markdown"});
  const asset=app.ctx.saveAttachment({buffer:Buffer.from("template image"),originalname:"image.png",mimetype:"image/png"},source.id);
  await app.ctx.updateNote(source.id,{cover:asset.url,icon:asset.url,content:{markdown:"![photo]("+asset.url+")"}});
  const template=(await app.request("/templates",{noteId:source.id,name:"Visual snapshot"})).value;
  assert.notEqual(template.icon,asset.url);
  await app.ctx.permanentlyDeleteNote(source.id);
  const made=(await app.request("/templates/"+template.id+"/create",{})).value;
  assert.equal((await fetch(app.base+made.icon)).status,200);
  assert.equal((await fetch(app.base+made.cover)).status,200);
  assert.equal(made.content.markdown,"![photo]("+made.cover+")");

  const html=app.ctx.createNote({title:"HTML",kind:"html",content:{files:{"index.html":'<h1>{{title}}</h1><img src="media/photo.png">'},entry:"index.html"}});
  app.ctx.db.prepare("INSERT INTO html_assets(note_id,path,mime,data) VALUES (?,?,?,?)").run(html.id,"media/photo.png","image/png",Buffer.from("html image"));
  const htmlTemplate=(await app.request("/templates",{noteId:html.id,name:"HTML snapshot"})).value;
  await app.ctx.permanentlyDeleteNote(html.id);
  const copy=(await app.request("/templates/"+htmlTemplate.id+"/create",{title:"New HTML"})).value;
  assert.ok(copy.content.files["index.html"].includes("<h1>New HTML</h1>"));
  assert.equal(app.ctx.db.prepare("SELECT data FROM html_assets WHERE note_id=? AND path=?").get(copy.id,"media/photo.png").data.toString(),"html image");
});

test("workspace backups restore templates, layouts and saved searches with remapped note, notebook and image IDs",async t=>{
  const app=await workspace(t),book=app.ctx.createNotebook({name:"Backup collection"});
  const note=app.ctx.createNote({title:"Portable page",kind:"markdown",notebook_id:book.id});
  const image=app.ctx.saveAttachment({buffer:Buffer.from("portable image"),originalname:"cover.png",mimetype:"image/png"},note.id);
  await app.ctx.updateNote(note.id,{cover:image.url,icon:image.url,coverPosition:{x:12,y:74},content:{markdown:"[self](/?note="+note.id+")"}});
  const template=(await app.request("/templates",{noteId:note.id,name:"Portable template"})).value;
  const preset=(await app.request("/workspaces",{name:"Reading",layout:{current:note.id,tabs:[{id:note.id,title:note.title}],secondary:{id:note.id},splitShare:52}})).value;
  const search=(await app.request("/saved-searches",{title:"Collection",query:{notebook_id:book.id,q:"Portable"}})).value;
  app.ctx.setSetting("dailyTemplateId",template.id);app.ctx.setSetting("dailyNotebook",book.id);
  app.ctx.setSetting("vaultSync",{path:"/example/local/vault",enabled:false,notebookId:book.id});
  app.ctx.setSetting("workspaceTreeOrder", {root:["book:"+book.id], [book.id]:["note:"+note.id]});
  app.ctx.setSetting("workspaceTreeShortcuts", [{id:note.id,viewId:"default",title:"Portable shortcut"}]);
  const exported=await fetch(app.base+"/api/export/workspace");assert.equal(exported.status,200);
  const bytes=new Uint8Array(await exported.arrayBuffer());
  const manifest=JSON.parse(strFromU8(unzipSync(bytes)["workspace.json"]));
  assert.ok(manifest.settings.noteTemplates.length);
  assert.ok(manifest.settings.savedWorkspaces.length);
  assert.ok(manifest.settings.savedSearches.length);
  assert.equal(Object.hasOwn(manifest.settings,"vaultSync"),false);
  assert.deepEqual(manifest.settings.workspaceTreeOrder[book.id],["note:"+note.id]);
  assert.equal(manifest.settings.workspaceTreeShortcuts[0].id,note.id);
  const form=new FormData();form.append("files",new Blob([bytes],{type:"application/zip"}),"backup.zip");
  const imported=await fetch(app.base+"/api/import",{method:"POST",body:form}),result=await imported.json();
  assert.equal(imported.status,201,JSON.stringify(result));
  const copy=result.notes.find(item=>item.title===note.title);
  assert.notEqual(copy.id,note.id);assert.notEqual(copy.notebook_id,book.id);
  assert.notEqual(copy.cover,image.url);assert.notEqual(copy.icon,image.url);
  assert.equal(copy.cover,copy.icon);
  assert.deepEqual(copy.coverPosition,{x:12,y:74});
  assert.equal((await fetch(app.base+copy.cover)).status,200);
  const settings=app.ctx.settings();
  assert.deepEqual(settings.workspaceTreeOrder.root,["book:"+book.id,"book:"+copy.notebook_id]);
  assert.deepEqual(settings.workspaceTreeOrder[book.id],["note:"+note.id]);
  assert.deepEqual(settings.workspaceTreeOrder[copy.notebook_id],["note:"+copy.id]);
  assert.equal(settings.workspaceTreeShortcuts.length,2);
  assert.equal(settings.workspaceTreeShortcuts[1].id,copy.id);
  assert.equal(settings.workspaceTreeShortcuts[1].viewId,"default");
  const restoredPreset=settings.savedWorkspaces.find(item=>item.id!==preset.id);
  assert.equal(restoredPreset.layout.current,copy.id);
  assert.equal(restoredPreset.layout.tabs[0].id,copy.id);
  assert.equal(restoredPreset.layout.secondary.id,copy.id);
  assert.equal(settings.savedSearches.find(item=>item.id!==search.id).query.notebook_id,copy.notebook_id);
  assert.equal(settings.dailyNotebook,copy.notebook_id);
  const restoredTemplate=settings.noteTemplates.find(item=>item.id===settings.dailyTemplateId);
  assert.notEqual(restoredTemplate.id,template.id);
  assert.ok(restoredTemplate.content.markdown.includes(copy.id));
  assert.notEqual(restoredTemplate.icon,template.icon);
  assert.equal((await fetch(app.base+restoredTemplate.icon)).status,200);
  assert.equal(settings.vaultSync.path,"/example/local/vault");
  assert.equal(settings.noteTemplates.length,2);
  assert.equal(settings.savedWorkspaces.length,2);
  assert.equal(settings.savedSearches.length,2);
});


test("template self-links follow fresh pages and blocks while links to other pages and code stay unchanged", async t => {
  const app=await workspace(t),other=app.ctx.createNote({title:"Other page"}),source=app.ctx.createNote({title:"Self links",content:{blocks:[]}});
  const own='/?note='+source.id+'&block=anchor',outside='/?note='+other.id+'&block=anchor';
  await app.ctx.updateNote(source.id,{content:{blocks:[
    {id:'anchor',type:'paragraph',content:'Target'},
    {id:'link',type:'paragraph',content:[
      {type:'link',href:own,content:[{type:'text',text:'Self',styles:{}}]},
      {type:'link',href:outside,content:[{type:'text',text:'Other',styles:{}}]}
    ]}
  ]}});
  const template=(await app.request('/templates',{noteId:source.id,name:'Self link template'})).value;
  const result=await app.request('/templates/'+template.id+'/create',{});assert.equal(result.status,201);
  const note=result.value,links=note.content.blocks[1].content;
  assert.notEqual(note.content.blocks[0].id,'anchor');
  assert.equal(links[0].href,'/?note='+note.id+'&block='+note.content.blocks[0].id);
  assert.equal(links[1].href,outside);
  const markdown=app.ctx.createNote({title:'Markdown self link',kind:'markdown',content:{markdown:''}});
  const address='/?note='+markdown.id;
  await app.ctx.updateNote(markdown.id,{content:{markdown:'[Self]('+address+')\n\n`[example]('+address+')`'}});
  const markdownTemplate=(await app.request('/templates',{noteId:markdown.id,name:'Markdown links'})).value;
  const copy=(await app.request('/templates/'+markdownTemplate.id+'/create',{})).value;
  assert.equal(copy.content.markdown,'[Self](/?note='+copy.id+')\n\n`[example]('+address+')`');
});
