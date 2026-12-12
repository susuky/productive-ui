const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{execFileSync}=require('node:child_process')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd()]}))
const rev='5a307161418a179e18adf43781c0a3a13b4e9ba2',dir=__dirname,actions=require('./work-2/work-checks.json')
const target=['Brief','Source','Checks','License'].map(label=>{
 const github=actions.find(x=>x.id==='work request '+label).detail
 const file=github.split('/main/').at(-1)
 if(!file.startsWith('docs/apps/court-score'))throw Error(file)
 return {label,github,file,localFile:label==='Source'?file+'/score.js':file}
})
const server=http.createServer((req,res)=>{
 const found=target.find(x=>'/'+x.localFile===req.url)
 if(!found){res.writeHead(404);return res.end()}
 const data=execFileSync('git',['show',rev+':'+found.localFile])
 res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Content-Length':data.length});res.end(data)
})
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({headless:true})
 try{
  const p=await browser.newPage()
  for(let x of target){
   const response=await p.goto(origin+'/'+x.localFile)
   x.status=response.status();x.bytes=Number(response.headers()['content-length'])
   if(!response.ok()||!x.bytes)throw Error(x.label)
   if(x.label!=='Checks')await p.screenshot({path:path.join(dir,'work-local-'+x.label+'.jpg'),quality:78})
  }
  fs.writeFileSync(path.join(dir,'work-paths.json'),JSON.stringify({rev,note:'以實際點擊的 GitHub 目標對照固定版本公開檔案。Source 開啟該目錄內計分腳本。Checks 只保留出站路徑、本機 HTTP 狀態與檔案大小。',target},null,2))
 }finally{await browser.close();server.closeAllConnections();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

