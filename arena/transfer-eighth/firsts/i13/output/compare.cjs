const {chromium}=require('playwright');
const [a,b]=require('../input/show.json').cues.slice(17);
(async()=>{
const browser=await chromium.launch({headless:true,args:['--disable-gpu']});
try{
const page=await browser.newPage({viewport:{width:320,height:480},deviceScaleFactor:1,isMobile:true,hasTouch:true});
let index=0
for (const layout of [
  '<header>NEXT • Scene Two &emsp; 18/24</header><h1 style="font-size:62px;margin:18px 0;color:#ffca5b">☀ LX 12.5</h1><h2>'+a.trigger+'</h2><p>↳ '+a.action+'</p><small>▱ '+a.note+'</small><hr><header>FOLLOWING</header><h3 style="color:#cda4ff">SND 12.5</h3><p>'+b.trigger+' → '+b.action+'</p>',
  '<header>NEXT • Scene Two &emsp; 18/24</header><div style="display:grid;grid-template-columns:90px 1fr;gap:20px;margin-top:28px"><strong style="font-size:36px;color:#ffca5b">LX<br>12.5</strong><div><h2>'+a.trigger+'</h2><p>'+a.action+'</p><small>'+a.note+'</small></div></div><hr><header>FOLLOWING</header><div style="display:grid;grid-template-columns:90px 1fr;gap:20px;margin-top:20px"><strong style="font-size:26px;color:#cda4ff">SND 12.5</strong><div><h3>'+b.trigger+'</h3><p>'+b.action+'</p></div></div>'
]){
await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><style>*{margin:0}body{font:16px/1.35 Arial;padding:16px;color:#f6f6fa;background:#171b20}small{color:#b0b8be}header{letter-spacing:1px;font:14px monospace;color:#bcf85c}p,h3{margin:9px 0}hr{border:0;border-top:1px dashed #6a747e;margin:22px 0}footer{position:absolute;bottom:14px;left:14px;right:14px;display:flex;gap:14px}button{flex:1;padding:13px;font-weight:bold;font-size:20px;border:0;background:#bcf85c;border-radius:10px}button:first-child{background:#363c45;color:#fff;flex:.5}</style>'+layout+'<footer><button>Undo</button><button>GO →</button></footer>');
await page.screenshot({path:'output/compare'+index+++'.png'})
}
} finally {await browser.close()}
})()
