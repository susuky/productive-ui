const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async fn=>{
  let root='site';
  const server=http.createServer((req,res)=>{
    const name=req.url.split('?')[0].slice('/northbank/'.length)||'index.html';
    if(!['index.html','app.js','sample.js','style.css','tools.js'].includes(name)){res.writeHead(404);res.end();return}
    res.setHeader('content-type',({'js':'application/javascript','html':'text/html','css':'text/css'})[name.split('.').pop()]+'; charset=utf-8');
    res.setHeader('Cache-Control','no-store');
    res.end(fs.readFileSync(root+'/'+name));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/northbank/';
  let browser;
  try{
    browser=await chromium.launch({args:['--no-sandbox']});
    const screen=async (w=1440,h=w===320?480:w===390?640:900)=>{
      const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:w<600,hasTouch:w<600,locale:'en-US',deviceScaleFactor:1});
      const p=await ctx.newPage();p.setDefaultTimeout(2700);p.on('pageerror',e=>console.error(e));
      p.key=key=>p.keyboard.press(key); p.type=s=>p.keyboard.insertText(s);
      p.focused=()=>p.evaluate(()=>[document.activeElement.tagName,document.activeElement.id,document.activeElement.innerText?.slice(0,40)]);
      p.shot=async name=>{await p.screenshot({path:'output/'+name+'.png',animations:'disabled'})};
      p.data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)));
      await p.goto(url);
      console.log('CSS',await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]));
      return p;
    };
    await fn({screen,assert,fs,serve:name=>root=name,url})
  }finally{await browser?.close();server.close()}
};
