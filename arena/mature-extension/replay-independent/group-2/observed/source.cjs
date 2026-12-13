const {aliases,fs,write,path,now}=require('./base.cjs');
function paths(root,prefix=''){
return fs.readdirSync(root,{withFileTypes:true}).flatMap(d=>d.isDirectory()?paths(path.join(root,d.name),prefix+d.name+'/'):[prefix+d.name])}
const source='original/app';
const read=(a,f)=>fs.readFileSync('../../../'+a+'/'+f,'utf8');
const pathsOf=a=>paths('../../../'+a);
const upstream=pathsOf(source),collect={reviewedAt:now()};
for(const a of [source,...aliases]){
 const names=pathsOf(a);
 const counts=Object.fromEntries(['lib','codemirror','emoji'].map(d=>[d,names.filter(n=>n.startsWith(d+'/')).length]));
 const references={};
 const sample={'index.html':/(id="(openbutton|browsersavebutton|sharebutton|readbutton|spellbutton|nightbutton|savebutton|saveas-markdown|saveas-html|in"|out")|script.*(codemirror\/lib\/codemirror|markdown-it|index\.js|versions\.js))/,
 'index.js':/CodeMirror\.fromTextArea|editor\.on\('change', update\)|^function (toggle|saveAs|saveInBrowser|setOutput|openFile|update\(|start|loadDraft)|document\.title =|storage.*content|localStorage.*content|\.location\.hash =|editor\.addKeyMap|editor\.setValue|render_tasklist|markdownit|newlineAndIndentContinueMarkdownList/,
 'index.css':/^\s*#in\s*\{|^\s*#menu\s*\{|z-index:\s*(99|1000)|^@media .*1024|@media print/,
 'versions.js':/localStorage\.|markdown-editor.versions|\.getValue\(|\.setValue\(|replaceRange|loadDraft\(|editor\.undo\(|\.text.*draft|lineDiff|saveVersion|compare\(/};
 for(let [f,rx] of Object.entries(sample))if(names.includes(f))references[f]=read(a,f).split('\n').flatMap((line,i)=>rx.test(line)?[{line:i+1,source:line.trim().slice(0,165)}]:[]);
 const res={alias:a,total:names.length,counts,withoutUpstreamPath:upstream.filter(e=>!names.includes(e)),extraPaths:names.filter(e=>!upstream.includes(e)),license:read(a,'LICENSE').split('\n').slice(0,5),references};
 collect[a]=res;
 console.log(a,res.total,counts,res.withoutUpstreamPath,res.extraPaths,res.license[2],references['index.js'].length)
}
write('source-observations.json',collect);
