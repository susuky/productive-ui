const {fs,path,out,save,load,url,study,start,opts,shot,pause,snapshot}=require('./common.cjs');
const {isDeepStrictEqual:same}=require('node:util'),base=path.resolve('arena/transfer-fourth'),starter=base+'/inputs/checkin-desk/app/',sample=base+'/inputs/checkin-desk/samples/evening.json',initial=load('ordinary/event.json'),handoff=load('ordinary/event.json');
const ids=JSON.parse(fs.readFileSync(base+'/identity-reveal.json')).filter(v=>v.task==='checkin-desk');
const original=url+'__controlled_fixture__/index.html',sealed=url+'__untouched_entry__/index.html';
(async()=>{let b=await start();try{
const all=[];
for(let {id} of ids){let q=await b.newPage(opts(390));q.setDefaultTimeout(9700);let r={id,errors:[]},prefix='arena:transfer4-'+id+':';all.push(r);
q.on('pageerror',e=>r.errors.push(e.message));q.on('dialog',d=>d.accept());let act=x=>q.locator('#'+x).tap();
const route=(branch,dir)=>q.route(url+branch+'/**',a=>a.fulfill({path:dir+path.basename(a.request().url())}));await route('__controlled_fixture__',starter);await route('__untouched_entry__',base+'/firsts/'+id+'/site/');
const originalLoad=async file=>{await q.goto(original);let f=q.waitForEvent('filechooser');await act('import');await (await f).setFiles(file);await q.getByText('C109',{exact:true}).first().waitFor({timeout:2400}).catch(()=>pause(250));await pause(180)};
const state=async()=>q.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.endsWith('checkin-desk/v1')).map(([k,v])=>[k,JSON.parse(v)])));
const down=async n=>{let d=q.waitForEvent('download');await act('export');let item=await d;await item.saveAs(out('transfer-session/'+n+'.json'));return load('transfer-session/'+n+'.json')};
const visit=async (target,step)=>{await q.goto(target,{timeout:22000});await pause(370);let s=await snapshot(q);await shot(q,'transfer-session/'+id+'-'+step);let keys=await state();save('transfer-session/'+id+'-'+step+'.json',{...s,keys});return {url:s.url,content:s.text.slice(0,110),showsImported:s.text.includes('補件')||s.controls.some(x=>x[1].includes('補件'))||s.text.includes('6 / 14')||await q.locator('input').evaluateAll(els=>els.some(v=>v.value==='C109')),keys:Object.keys(keys),unchangedOriginal:same(initial,keys['checkin-desk/v1']),hasScoped:!!keys[prefix+'checkin-desk/v1']}};
try{await originalLoad(out('ordinary/event.json'));r.initialExact=same(await down(id+'-starter'),initial);if(id==='r07')await shot(q,'transfer-session/r07-starter');
r.live=await visit(url+'candidates/transfer4-'+id+'/index.html','live');
r.frozen=await visit(sealed,'frozen');
}catch(e){r.errors.push(e.message)}finally{await q.close();save('transfer-session/compare.json',all);console.log(id,r.initialExact,r.live?.showsImported,r.frozen?.showsImported,r.errors)}}}finally{await b.close()}})();
