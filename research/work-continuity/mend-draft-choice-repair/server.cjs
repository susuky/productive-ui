const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.join(__dirname,'site/docs')
const server=http.createServer((req,res)=>{
 let uri=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/productive-ui\//,'/')
 if(uri.endsWith('/')) uri+='index.html'
 let file=path.resolve(root,'.'+uri)
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){ res.writeHead(404).end('missing');return; }
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json','.png':'image/png','.csv':'text/csv'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
});
const start=async()=>{await new Promise(done=>server.listen(0,'127.0.0.1',done));return 'http://127.0.0.1:'+server.address().port+'/productive-ui/apps/mend/'};
module.exports={fs,path,server,chromium,start};
