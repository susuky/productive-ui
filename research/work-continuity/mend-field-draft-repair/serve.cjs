const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),http=require('node:http'),{chromium}=require('playwright');
const ref='df4704cda175daaccc944a9a42331c7d8a996340',dir=__dirname,site=process.env.MEND_CANDIDATE_SITE||path.join(dir,'baseline'),app=path.join(site,'docs/apps/mend');
async function serve(run){
 fs.mkdirSync(site,{recursive:true});
 if(!process.env.MEND_CANDIDATE_SITE){
 const archive=spawnSync('git',['archive',ref,'docs/apps/mend'],{maxBuffer:64*1024*1024});
 if(archive.status) throw Error(archive.stderr.toString());
 const untar=spawnSync('tar',['-x','-C',site],{input:archive.stdout}); if(untar.status)throw Error(untar.stderr.toString());
 }
 const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 const file=path.resolve(site,'docs','.'+pathname+(pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(app+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'};
 res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});await run(browser,'http://127.0.0.1:'+server.address().port+'/apps/mend/')}
 finally{if(browser)await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r))}
}
module.exports={serve,ref,app};
