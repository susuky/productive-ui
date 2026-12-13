// 工作人員在 390 × 844 的手機上從名單中查證來賓，隨即報到。
// 找人看姓名、場次、票號，直接報到。備註點入編輯。交接與名單下載收在同一入口。
// 沿用活動工作階段與篩選，改成每人一列，手機開啟就地可編輯的底層面板。
// 第一眼看到本場活動與第一批來賓，以清楚的識別證資訊為主。
// Noto Sans TC 400/700，墨綠與青綠，白底，選中列淺綠；手繪報到票 SVG 作識別。
// 初次進入呈現匯入或示範。完成更新即變色及顯示可復原對象。無結果可重設，匯入錯誤保留原活動。
const http=require('http'), fs=require('fs'), {chromium}=require('playwright');
module.exports=async function run(fn){
  const server=http.createServer((req,res)=>{
    let file=req.url.split('?')[0].replace('/original/','input/app/').replace('/task/desk/','site/');
    if(file.endsWith('/'))file+='index.html';
    if(!/^(input\/app|site)\/(index\.html|app\.css|app\.js|sample\.json)$/.test(file))return res.writeHead(404).end();
    res.setHeader('Content-Type',{'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json'}[file.split('.').pop()]+'; charset=utf-8');
    res.end(fs.readFileSync(file));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({headless:true,args:['--disable-gpu']});
    const base='http://127.0.0.1:'+server.address().port;
    await fn(browser,base+'/task/desk/',base+'/original/');
  }finally{if(browser)await browser.close(); await new Promise(resolve=>server.close(resolve))}
};
