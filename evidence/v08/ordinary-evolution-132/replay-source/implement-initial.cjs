globalThis.destinations=['docs/studies/stillwork/refinement-47/demo','docs/studies/plain-brief-bookshop/refinement-10','docs/studies/plain-brief-photography/refinement-13'];
globalThis.frozenSource=[];
for(let i=0;i<sources.length;i++){
  fs.mkdirSync(destinations[i],{recursive:true});
  for(const f of fs.readdirSync(sources[i])){
    const source=sources[i]+'/'+f,body=read(source);
    frozenSource.push({source,body});
    writeNew(E+'/source-before/'+['stillwork','bookshop','photography'][i]+'/'+f,body);
    writeNew(destinations[i]+'/'+f,body);
  }
}
const sw=destinations[0]+'/demo.js';
patch(sw,"  const status=t.status==='waiting'?'Waiting':t.status==='archived'?'Archived':'Open';","  const status=t.status==='waiting'?'Waiting':t.status==='archived'?'Archived':'Open';\n  const linked=state.notes.filter(n=>n.conversationId===t.id);\n  const documentAction=linked.length?'<button class=\"btn link-document\" type=\"button\" data-open-linked-note=\"'+linked[0].id+'\" aria-label=\"Open document: '+esc(linked[0].title||'Untitled')+'\" title=\"'+esc(linked[0].title||'Untitled')+'\">Open document</button>':(state.notes.length?'<button class=\"btn link-document\" id=\"link-existing-note\" type=\"button\">Link document</button>':'');");
patch(sw,"+(state.notes.length?'<button class=\"btn link-document\" id=\"link-existing-note\" type=\"button\">Link document</button>':'')+"," +documentAction+");
patch(sw,"'+linkedDocumentActions(t.id)+'<button id=\"edit-conversation\"","'+linkedDocumentActions(t.id)+(linked.length?'<button id=\"link-existing-note\" type=\"button\">Link another document</button>':'')+'<button id=\"edit-conversation\"");
const bk=destinations[1];
patch(bk+'/index.html','id="navDesk">已預留</button>','id="navDesk">取書台</button>');
patch(bk+'/index.html','title="書目與資料">管理</button>','title="書目與資料">書目管理</button>');
patch(bk+'/app.js','<h1>已預留</h1>','<h1>取書台</h1>');
patch(bk+'/app.js','>回到已預留</button>','>回到取書台</button>');
patch(bk+'/app.js','data-view="desk">查看已預留</button>','data-view="shelf">繼續逛書</button>');
patch(bk+'/evolution.css',read(bk+'/evolution.css'),read(bk+'/evolution.css')+'\n/* Pickup dates size their own column; the adjacent reader uses the remaining width. */\n@media(max-width:760px){\n .reservation-table tr[data-reservation]{grid-template-columns:max-content minmax(0,1fr);column-gap:16px}\n .reservation-table tr[data-reservation] td{min-width:0}\n .reservation-table .customer-button{max-width:100%;overflow-wrap:anywhere}\n}\n');
patch(destinations[2]+'/app.js'," if(filter==='saved')return photos.filter(p=>draft.references.includes(p.id));"," if(filter==='saved')return draft.references.map(id=>photos.find(p=>p.id===id)).filter(Boolean);");
for(const [i,from,to] of [[0,'stillwork-refinement-46-v3','stillwork-refinement-47-v1'],[1,'yebian-refinement-9-v1','yebian-refinement-10-v1'],[2,'manri-refinement-12-v1','manri-refinement-13-v1']])patch(destinations[i]+'/sw.js',from,to);
for(const p of [destinations[0]+'/index.html',destinations[0]+'/sw.js']){
 patch(p,'demo.js?v=122','demo.js?v=132');patch(p,'evolution.css?v=122b','evolution.css?v=132');
}
for(const p of [destinations[1]+'/index.html',destinations[1]+'/sw.js',destinations[2]+'/index.html',destinations[2]+'/sw.js'])patch(p,'evolution.css?v=122','evolution.css?v=132');
for(const p of [destinations[2]+'/index.html',destinations[2]+'/sw.js'])patch(p,'app.js?v=refinement11','app.js?v=132');
return {created:destinations,sourceUnchanged:frozenSource.every(x=>read(x.source)===x.body),syntax:[sw,bk+'/app.js',destinations[2]+'/app.js'].map(p=>[p,sh(['node','--check',p])])};
