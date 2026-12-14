const {chromium}=require('playwright'),fs=require('node:fs'), http=require('node:http'),path=require('node:path');
const assert=require('node:assert/strict');
const sample=JSON.parse(fs.readFileSync('input/sample.json'));
async function host(run,root='site'){
 const server=http.createServer((req,res)=>{
 const fn=decodeURI(req.url.split('?')[0]).replace(/^\/local\//,'')||'index.html';
 if(!/^[\w.-]+$/.test(fn)){res.writeHead(404);return res.end()}
 fs.readFile(path.join(root,fn),(e,b)=>{if(e){res.writeHead(404);return res.end()}res.setHeader('Content-type',({'html':'text/html','js':'text/javascript','css':'text/css','svg':'image/svg+xml'})[fn.split('.').pop()]+'; charset=utf-8');res.end(b)})
 });
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+server.address().port+'/local/';
 let browser;
 try{
 browser=await chromium.launch({args:['--disable-gpu']});
 const errors=[],outside=[];
 async function open(width,height,where=''){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<500,hasTouch:width<500,locale:'en-US'});
 await context.route('**/*',r=>{if(r.request().url().startsWith(new URL(url).origin+'/'))return r.continue();outside.push(r.request().url());return r.abort()});
 const p=await context.newPage();p.setDefaultTimeout(3200);p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+where);console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));
 return p;
 }
 await run(open,url);
 assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);
 }finally{await browser?.close();server.close()}
}
const shot=(p,name)=>p.screenshot({path:'output/'+name+'.png',animations:'disabled'});
const get=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
module.exports={host,get,shot,assert,fs,sample};
