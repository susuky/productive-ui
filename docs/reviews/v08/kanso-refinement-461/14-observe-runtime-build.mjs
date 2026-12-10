export default async function(s){
 const p=s.candidatePage;s.page=p;
 const state=await p.evaluate(async()=>({serviceWorker:navigator.serviceWorker.controller?.scriptURL,scripts:[...document.querySelectorAll('script[src]')].map(e=>e.src),styles:[...document.querySelectorAll('link[rel=stylesheet]')].map(e=>e.href),bold:[...document.querySelectorAll('[aria-label="粗體"]')].map(e=>({cls:e.className,visible:!!e.getClientRects().length})),blocks:[...document.querySelectorAll('.bn-block-content')].map(e=>({type:e.dataset.contentType,text:e.innerText}))}));
 const html=await s.fs.readFile(s.path.join(s.dist,'index.html'),'utf8');
 const result={state,currentDistHtml:html,exact:[]};
 for(const src of [...state.scripts,...state.styles]){const pathname=new URL(src).pathname;let local;try{local=await s.fs.readFile(s.path.join(s.dist,pathname.replace(/^\//,'')),'utf8');}catch{result.exact.push({pathname,localMissing:true});continue;}
 const browser=await p.evaluate(async url=>await(await fetch(url)).text(),src);result.exact.push({pathname,localBytes:local.length,browserBytes:browser.length,equal:local===browser});}
 await s.record('14-runtime-source-association.json',result);return result;
}