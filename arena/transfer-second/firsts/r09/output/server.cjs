const http=require('http'), fs=require('fs'), {execFileSync}=require('child_process');
module.exports=async (root,run)=>{
const server=http.createServer((req,res)=>{
  const name=req.url.split('?')[0].split('/').pop()||'index.html'
  if(!['index.html','app.js','style.css','sample.json'].includes(name)){ res.writeHead(204);res.end();return }
  res.setHeader('Content-Type',{'index.html':'text/html; charset=utf-8','app.js':'text/javascript','style.css':'text/css','sample.json':'application/json'}[name]);res.end(fs.readFileSync(root+'/'+name));
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
try { await run('http://127.0.0.1:'+server.address().port+'/design/labels/') } finally {server.closeAllConnections(); server.close()}
}
if (require.main===module) module.exports(process.argv[2],async(url)=>{
const {spawn}=require('child_process')
await new Promise(ok=>spawn('node',['guide/scripts/shoot.mjs',url,'--size','desktop,mobile','--out','output/'+process.argv[3]],{stdio:'inherit'}).on('exit',code=>{process.exitCode=code;ok()}))
})
