const fs=require('node:fs'),path=require('node:path');const group=path.resolve(process.env.RESULTS||__dirname);
const sizes=['390x844','320x568','390x640','320x480'];
const archive={};
for(const a of ['V16','V20','V02','V14']){
 let d={};archive[a]=d;
 for(const [label,stages] of [
   ['1440x900-origin',['search-open','search-one','search-two','before','edited','undo','redo','tree-returned','west-added','both-added','nav-west','nav-east','note-revised','east-removed','east-readded','pre-export']],
   ...sizes.map(s=>[s+'-phone',['received-first','east','west','edit-8','undo','redo','focus-8','note-updated','search-open','search-one','search-two','code','tree']]),
   ...sizes.map(s=>['1440x900-back-'+s,['received-first','east','west']])]){
 const retry=path.join(group,'trace',a+'-'+label+'-retry.json');const name=fs.existsSync(retry)?retry:path.join(group,'trace',a+'-'+label+'.json');if(!fs.existsSync(name)){console.log('missing',name);continue}
 const l=JSON.parse(fs.readFileSync(name,'utf8'));d[label]={};
 for(const label2 of stages){const e=(label2==='edit-8'?l.find(r=>r.stage==='edit-8-retry'):null)||l.find(r=>r.stage===label2);if(!e){console.log('missing',label,label2);continue}
 const selected=e.current.join('|').replace(/\s+/g,' '),pos=(k)=>e.treeCells[k]?Math.round(e.treeCells[k].y):null;
 const row=e.rows.map(x=>x.split(':').pop()).join('/'), west=pos(8)??pos(7)??pos(4);
 d[label][label2]={image:e.image,selected,row,note:e.note,eastY:pos(1),westY:west,route:e.route,titleY:e.titleCellBounds.map(v=>Math.round(v.y)),toolbar:e.ui.split('\n').filter(v=>/▾|搜尋|results/.test(v)).map(v=>v.trim()),dialog:e.dialogs};
 }
 const events=d[label];
 const short=s=>{const e=events[s];if(!e)return '∅';const selected=e.selected.match(/(西區|東區)/)?.[0]||'$';return selected+' '+(e.note??'-')+' '+(e.row||'-')+' y'+(selected==='東區'?e.eastY:e.westY)};
 if(label.includes('phone'))console.log(a,label,['received-first','east','west','edit-8','undo','redo','note-updated'].map(short).join(' → '),'search',events['search-two']?.titleY,'code',events.code?.toolbar.find(t=>t.includes('▾')),events.tree?.toolbar.find(t=>t.includes('▾')));
 if(label.includes('back'))console.log(a,label,['received-first','east','west'].map(short).join(' → '));
 }
}
fs.writeFileSync(path.join(group,'observed-steps.json'),JSON.stringify(archive,null,2)+'\n');
