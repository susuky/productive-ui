export async function integrate() {
 const inputs=JSON.parse(fs.readFileSync(path.join(R,'INPUTS.json'),'utf8'));
 const publications=JSON.parse(fs.readFileSync(path.join(R,'PUBLICATIONS.json'),'utf8'));
 const dataPath=path.join(root,'docs/cases/product-data.js');
 const source=fs.readFileSync(dataPath,'utf8');
 const cases=JSON.parse(source.replace(/^export const cases = /,'').replace(/;\s*$/,''));
 const preimages=path.join(R,'preimages');fs.mkdirSync(preimages,{recursive:true});
 const preserve=relative=>{const from=path.join(root,relative),to=path.join(preimages,relative+'.txt');if(fs.existsSync(from)&&!fs.existsSync(to)){fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);}};
 const write=(relative,value)=>{preserve(relative);fs.writeFileSync(path.join(root,relative),value);};
 const measurements=[];
 for(const id of ['atlas','kanso']){
  const input=inputs[id],product=cases.find(p=>p.id===id),publication=publications[id];
  if(![input.expectedPreviousRelease,input.release].includes(product.currentPublication?.release))throw new Error('Unexpected current source for '+id);
  const added=[];
  for(const [viewId,label,width,height,before,after,description] of input.pairs){
   const frame={id:viewId,label,width,height,description:description.replace('from32','from 32').replace('to911','to 911').replace('same90','same 90').replace('fromy','from y').replace(' toy',' to y').replace('complete42','complete 42').replace('complete37','complete 37').replace('from4','from 4').replace('to5','to 5').replace('at390','at 390').replace('from125','from 125').replace('to239','to 239').replace('complete1583','complete 1,583').replace('and32','and 32')};
   for(const [phase,file] of [['before',before],['after',after]]){
    const from=path.join(root,input.sourcePrefix,file),bytes=fs.readFileSync(from);
    const actual={width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20)};
    if(actual.width!==width||actual.height!==height)throw new Error(JSON.stringify({viewId,phase,expected:{width,height},actual}));
    const destination=path.join(root,input.destinationPrefix,file);
    fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(from,destination);
    frame[phase]=input.destinationPrefix.replace(/^docs\/cases\//,'')+file;
    measurements.push({viewId,phase,source:input.sourcePrefix+file,destination:input.destinationPrefix+file,...actual,bytes:bytes.length});
   }
   added.push(frame);
  }
  if(product.currentPublication.release!==input.release)product.publicationHistory=[product.currentPublication,...(product.publicationHistory||[])];
  product.views=[...added,...product.views.filter(v=>!added.some(n=>n.id===v.id))];
  product.currentPublication={...publication,viewIds:added.map(v=>v.id)};
 }
 write('docs/cases/product-data.js','export const cases = '+JSON.stringify(cases,null,2)+';\n');
 let viewer=fs.readFileSync(path.join(root,'docs/cases/products.js'),'utf8').replace("product-data.js?v=425","product-data.js?v=434");
 const plain="  viewSelect.replaceChildren(...product.views.map((item) => new Option(item.label, item.id)));";
 const grouped=`  const currentIds = new Set(storedProduct.currentPublication?.viewIds || []);
  if (currentIds.size) {
    const currentGroup = document.createElement('optgroup');
    currentGroup.label = 'Current comparisons';
    const earlierGroup = document.createElement('optgroup');
    earlierGroup.label = 'Earlier comparisons';
    for (const item of product.views) {
      (currentIds.has(item.id) ? currentGroup : earlierGroup).append(new Option(item.label, item.id));
    }
    viewSelect.replaceChildren(currentGroup, ...(earlierGroup.children.length ? [earlierGroup] : []));
  } else {
    viewSelect.replaceChildren(...product.views.map((item) => new Option(item.label, item.id)));
  }`;
 if(viewer.includes(plain))viewer=viewer.replace(plain,grouped);
 write('docs/cases/products.js',viewer);
 let index=fs.readFileSync(path.join(root,'docs/cases/index.html'),'utf8').replace('products.js?v=425','products.js?v=434');
 write('docs/cases/index.html',index);
 let renderer=fs.readFileSync(path.join(root,'scripts/render-case-index.mjs'),'utf8');
 if(!renderer.includes('renderProductStudies')){
  renderer="import { renderProductStudies } from './render-product-studies.mjs';\n"+renderer;
  renderer=renderer.replace("await mkdir(reportDir,{recursive:true});","report.studies=await renderProductStudies();\nawait mkdir(reportDir,{recursive:true});");
 }
 write('scripts/render-case-index.mjs',renderer);
 let homepage=fs.readFileSync(path.join(root,'docs/index.html'),'utf8');
 homepage=homepage.replace('href="cases/?case=kanso&amp;mode=after" aria-label="Kanso before-and-after case study"','href="cases/kanso/" aria-label="Kanso design case study"')
 .replace('src="cases/products/kanso/v08/iteration-419/final-desktop-read.png" alt="Kanso Index presents the complete working note beside its document map" width="1440" height="1000"','src="cases/products/kanso/v08/iteration-427/427-populated-1440.png" alt="Kanso keeps complete working notes and readable notebook names in one list" width="1440" height="900"')
 .replace('<p>Reading and canvas, before and after.</p>','<p>Stay with the writing.</p>')
 .replace('<a href="cases/?case=atlas&amp;mode=after"><div class="product-image">','<a href="cases/training-atlas/"><div class="product-image">')
 .replace('src="cases/products/training-atlas/v08/iteration-414/after-home1440.jpg" alt="Training Atlas orders the current workout, actual exercise weights and recent training in one view" width="1440" height="900"','src="cases/products/training-atlas/v08/iteration-428/13-after-active-desktop.png" alt="Training Atlas keeps four complete exercises and their current set values in view" width="1440" height="1000"')
 .replace('All six studies','All seven studies');
 write('docs/index.html',homepage);
 let sitemap=fs.readFileSync(path.join(root,'docs/sitemap.xml'),'utf8');
 const now=new Date().toISOString();
 for(const route of ['','cases/','evidence/']){
  const url='https://susuky.github.io/productive-ui/'+route;
  sitemap=sitemap.replace(new RegExp('<url><loc>'+url.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</loc>(?:<lastmod>[^<]*</lastmod>)?</url>'),'<url><loc>'+url+'</loc><lastmod>'+now+'</lastmod></url>');
 }
 for(const slug of ['training-atlas','kanso']){
  const url='https://susuky.github.io/productive-ui/cases/'+slug+'/';
  if(!sitemap.includes('<loc>'+url+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>'+now+'</lastmod></url>\n</urlset>');
 }
 write('docs/sitemap.xml',sitemap);
 save('01-matched-frame-publication.json',{at:now,measurements,products:cases.map(p=>({id:p.id,views:p.views.length,current:p.currentPublication?.release,history:p.publicationHistory?.map(q=>q.release)}))});
 return {frames:measurements.length,views:cases.reduce((n,p)=>n+p.views.length,0),sources:cases.slice(0,2).map(p=>p.currentPublication.release)};
}
