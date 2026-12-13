const {fs,path,dump,design,access,dot,wait,boot,snap,sizes,aliases}=require('./common.cjs');
const {ui}=require('./interactions.cjs');
const labeled=dot.replace('review_design [label="Review"]','review_design [label="Copy review"]');
const source=labeled.replace('digraph exhibit {','digraph exhibit {\n  // Exhibit reading route — 保留校樣 2026');
const expectedEdges=[...dot.matchAll(/(\w+) -> (\w+)/g)].map(m=>m[1]+'->'+m[2]).sort();
const expectedNodes=[...dot.matchAll(/^\s*(\w+) \[label="/gm)].map(m=>m[1]).sort();
const detail=async p=>p.evaluate(()=>{
 const groups=[...document.querySelectorAll('svg g.node')];
 const nodes=groups.map(el=>({id:el.querySelector('title')?.textContent,aria:el.getAttribute('aria-label'),name:el.querySelector('text')?.textContent,box:el.getBoundingClientRect().toJSON(),selected:el.getAttribute('aria-pressed')}));
 const edges=[...document.querySelectorAll('svg g.edge')].map(el=>({id:el.querySelector('title')?.textContent,label:el.querySelector('text')?.textContent}));
 let notes=document.querySelector('textarea:not(.ace_text-input)');
 let ae=document.activeElement,r=ae?.getBoundingClientRect();
 return {nodes,edges,note:notes?.value,focus:ae?.getAttribute('aria-label'),focusBox:r?.toJSON(),scroll:[scrollX,scrollY],w:innerWidth,h:innerHeight};
});
const parse=f=>{const data=JSON.parse(fs.readFileSync(f,'utf8'));const {dot:text,selected,notes,view,camera,depth,deep,engine}=data;return {file:f,selected,notes,view:view||camera,depth:depth||deep,engine,exactOriginal:text===dot,exactRename:text===labeled,exactComment:text===source,design:notes?.review_design===design,access:notes?.review_access===access,position:!!(view||camera)}};
async function describe(x){
 const d=await detail(x.p);d.exactDesign=d.note===design;d.exactAccess=d.note===access;
 d.edgeSet=d.edges.map(e=>e.id).sort().join('|')===expectedEdges.join('|');d.nodeSet=d.nodes.map(n=>n.id).sort().join('|')===expectedNodes.join('|');
 d.source=await x.p.evaluate(()=>window.ace?.edit('editor')?.getValue());d.exactOriginal=d.source===dot;d.exactRename=d.source===labeled;d.exactComment=d.source===source;
 d.summary=await ui(x).summary();return d
}
function journal(dir,x){
 fs.mkdirSync(dir,{recursive:true});let records={},now=x;
 const save=()=>dump(dir+'/results.json',records);
 const move=n=>{now=n};
 const record=(k,v)=>{records[k]=v;save()};
 const step=async(k,shot=true)=>{if(shot)await now.photo(dir+'/'+k);const d=await describe(now);record(k,d);return d};
 const fail=async(e,k='error')=>{console.log(x.id,k,String(e).slice(0,180));record(k+'Detail',String(e.stack));if(!now.p.isClosed())await step(k)};
 return {step,fail,record,move,records}
}
async function batch(run,extra=''){
 const as=process.argv.slice(2).length?process.argv.slice(2):aliases;
 await boot(async(open,browser)=>{for(let i=0;i<as.length;i+=2)await Promise.all(as.slice(i,i+2).map(a=>run(open,a,browser)))})
}
module.exports={fs,path,dump,design,access,dot,labeled,source,wait,boot,ui,snap,sizes,aliases,expectedEdges,expectedNodes,detail,parse,describe,journal,batch};
