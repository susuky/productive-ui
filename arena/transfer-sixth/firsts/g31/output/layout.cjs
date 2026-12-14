const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch({args:['--disable-gpu']}), p=await b.newPage({viewport:{width:320,height:480},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'en-US'});
const rows=[['Lucas Kao','S010 · East','00:37.00'],['Ethan Lee','S006 · West','00:35.60'],['Mila Wong','S003 · East','00:34.20'],['Zoe Wang','S011 · West','00:34.75'],['Ava Chen','S007 · South','00:36.15'],['Leo Yang','S012 · South','Unseeded']];
for (const kind of ['rows','blocks']){
await p.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;background:#f3f6f8;color:#092842;font:15px Arial}header{padding:13px;background:#082d45;color:white;font-weight:bold}nav,h3{display:flex;justify-content:space-between;margin:10px;font-size:15px;align-items:center}nav b{border-bottom:3px solid #17816f;padding:6px 0}section{margin:0 8px;background:white}article{height:53px;display:flex;align-items:center;gap:10px;padding:7px 10px;border-bottom:1px solid #c3d0d4;position:relative}i{display:grid;place-items:center;font:italic 900 20px Arial;background:#075973;color:white;min-width:29px;height:31px;border-top:4px solid #39d7be;border-radius:2px}small{display:block;color:#416276;margin-top:3px;font-size:12px}strong{font:700 14px monospace;margin-left:auto}h3 i{background:#193c52;height:25px;font:700 15px Arial}article:after{content:'›';font-size:22px;color:#466079}
.blocks{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:transparent}.blocks article{display:block;background:white;height:101px;border-top:3px solid #0d8276}.blocks i{float:right}.blocks strong{display:block;margin-top:14px;font-size:17px}.blocks article:after{position:absolute;bottom:18px;right:15px}
</style><header>Riverside Club Meet</header><nav><b>50 m Freestyle</b>100 m Freestyle</nav><h3>Heat 1 / 2 <span>‹　›</span></h3><section class="${kind}">${rows.map(([n,t,s],i)=>'<article><i>'+(i+1)+'</i><div><b>'+n+'</b><small>'+t+'</small></div><strong>'+s+'</strong></article>').join('')}</section>`);
await p.screenshot({path:'output/'+kind+'.png'})}
await b.close()})();
