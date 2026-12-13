const http=require("http"),fs=require("fs"),path=require("path"),root=path.resolve(__dirname,"../..")
const allowed=require("../../comparison.json").groups.find(x=>x.group===1).entries.map(e=>e.alias)
const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.csv':'text/csv'}
async function start(){const srv=http.createServer((req,res)=>{const file=path.resolve(root,"."+decodeURIComponent(new URL(req.url,'http://localhost').pathname))
if(!allowed.some(a=>file.startsWith(path.join(root,a)+"/"))||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
res.writeHead(200,{'Content-Type':(types[path.extname(file)]||"application/octet-stream"),'Cache-Control':'no-store'})
fs.createReadStream(file).pipe(res)
});await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));return srv}
module.exports=start
