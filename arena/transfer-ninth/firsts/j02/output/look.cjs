const name=process.argv[2]||'look';
require('./runner.cjs')(name,async({open,capture,log,assert,fs})=>{
 const src=fs.readFileSync('guide/scripts/shoot.mjs','utf8');
 const lint='('+src.slice(src.indexOf('function lintPage()'),src.indexOf('async function lint()'))+')()';
 async function inspect(p,shot){
   const result=await p.evaluate(lint);
   log(shot,'lint',result.map(({rule,examples})=>[rule,examples]),await p.evaluate(()=>({
     viewport:[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight],
     focus:document.activeElement.id,
     overflow:[...document.querySelectorAll('button,#fields,.tools,.actions,.history')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.id,n.className,n.clientWidth,n.scrollWidth]),
     fieldSpace:document.querySelector('#fields').clientHeight-document.querySelector('#fields').scrollHeight
   })));
   await capture(p,name+'-'+shot);
 }
 const p=await open();await inspect(p,'desktop');
 for(const w of [390,320]){
   const m=await open(w,w===390?640:480);
   await inspect(m,w+'-queue');
   await m.tap('#review');await inspect(m,w+'-review');
   await m.tap('#next');await m.tap('#next');
   await m.tap('#target');await m.fill('#target','測試 {index} {guest}');
   await m.tap('#approve');await inspect(m,w+'-error');
 }
});
