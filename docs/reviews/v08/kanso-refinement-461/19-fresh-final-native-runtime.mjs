export default async function(s){
 const p=s.candidatePage;
 const observed=await p.evaluate(()=>{
  const el=[...document.querySelectorAll('button')].find(e=>e.getAttribute('aria-label')==='復原'),key=el&&Object.keys(el).find(k=>k.startsWith('__reactProps$'));
  return{undoHandler:key?String(el[key].onClick):null,js:performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/\.js(?:\?|$)/.test(n))};
 });
 const resources=[];
 for(const url of [...new Set(observed.js)]){if(!url.startsWith(s.runtime.url))continue;const pathname=new URL(url).pathname;let local;try{local=await s.fs.readFile(s.path.join(s.dist,pathname.replace(/^\//,'')),'utf8');}catch{resources.push({pathname,localMissing:true});continue;}
 const cached=await p.evaluate(async url=>await(await fetch(url)).text(),url);resources.push({pathname,equal:local===cached,localLength:local.length,cachedLength:cached.length});}
 await s.record('19-loaded-application-modules.json',{observed,resources});
 s.firstCandidatePage=p;s.firstCandidateRuntime=s.runtime;s.firstCandidateContext=s.candidateContext;
 s.runtime=await s.startApp('candidate-final',30264);
 const view=await s.newPage('candidate-final',s.runtime.url);s.candidatePage=view.page;s.candidateContext=view.context;s.page=view.page;
 await view.page.getByRole('button',{name:'設定',exact:true}).click();await view.page.locator('input[type=file]').setInputFiles(s.path.join(s.evidence,'input-complete-workspace.zip'));
 await view.page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor({timeout:30000});
 await s.shot('19-final-source-full-native-import',view.page);
 return{observed,resources,newRuntime:s.runtime};
}