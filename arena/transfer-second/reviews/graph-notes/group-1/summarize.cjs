const {fs,aliases,sizes,parse,dump,dot,design,access,source,labeled}=require('./audit-tools.cjs');
const results={};
for(const a of aliases){
 const files=[];
 for(const d of ['first/work/'+a,'workflow/'+a,'workflow-retry/'+a,...sizes.map(s=>'matrix/'+a+'-'+s.join('x')),'camera/'+a]){
  if(!fs.existsSync(d))continue;
  for(const name of fs.readdirSync(d)){
   if(!/-(graphviz-workspace|exhibit.review)\.json$/.test(name))continue;
   const f=d+'/'+name,v=parse(f), obj=JSON.parse(fs.readFileSync(f,'utf8'));
   files.push({...v,corrected:obj.notes?.review_design===design+'\n已確認校樣。',dot:obj.dot});
  }
 }
 const outputs=require('./outputs/'+a+'/results.json');
 const workflow=require('./workflow/'+a+'/results.json'), editor=require('./editor/'+a+'/results.json'), settings=require('./settings/'+a+'/results.json'), layouts=require('./layouts/'+a+'/results.json');
 const repeated=workflow.corrected?workflow:require('./workflow-retry/'+a+'/results.json');
 const matrix=sizes.map(s=>{const d=require('./matrix/'+a+'-'+s.join('x')+'/results.json');return {size:s,preloaded:d['a-initial'].exactOriginal,original:d.sent.exactOriginal,design:d.sent.design,position:d.sent.selected,received:d['e-received'].exactDesign,modified:d['f-changed'].note===design+' ✓',entered:d.editor?.visible,editor:d.editor?.box}});
 const summary={a,notesCorrect:workflow['04-reopened-design'].exactDesign&&workflow['04-reopened-access'].exactAccess,label:workflow['05-renamed'].nodes.filter(n=>n.id.startsWith('review')).map(n=>[n.id,n.name]),restored:workflow['07-verify-design'].exactDesign&&workflow['07-verify-access'].exactAccess,corrected:repeated.corrected.notes.review_design===design+'\n已確認校樣。'&&repeated.corrected.notes.review_access===access&&repeated.corrected.exactComment,undo:editor.undo.exactComment,redo:editor.redo.source===editor.insert.source,replaced:editor.replaced.source===source.replace('Copy review','Copy verified'),settings:[settings.off.checked,settings.on.checked],layout:layouts.engines.map(k=>[k,layouts[k]?.nodes.length,layouts[k]?.edges.length,layouts[k]?.exactAccess]),presentation:[layouts.present1?.before.toggle,layouts.present3?.before.toggle,layouts.present7?.before.toggle],svg:outputs.svg.nodeSet&&outputs.svg.edgeSet,png:outputs.png.complete,shared:outputs.shared.exactAccess&&outputs.shared.exactComment,files:files.length,unknownSources:files.filter(f=>!(f.exactComment||f.exactRename||f.exactOriginal)).length};
 console.log(summary);results[a]={summary,matrix,files};
}
dump('download-observations.json',results);
