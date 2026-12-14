const {chromium}=require("playwright");
(async()=>{
const b=await chromium.launch({args:['--disable-gpu']});
try{
let p=await b.newPage({viewport:{width:320,height:480},isMobile:true,hasTouch:true,deviceScaleFactor:1,locale:'en-US'});
for(let i of [0,1]){
await p.setContent(`<meta name=viewport content="width=device-width,initial-scale=1">
<style>
body{margin:0;color:#153833;font:14px Ubuntu,Arial;background:#f4f5ef}header, section,aside{padding:13px}header{font-weight:600;background:#fff;display:flex;justify-content:space-between}small {font:12px "Ubuntu Mono";color:#50645f} section {background:#113f36;color:#fff;margin:10px;border-radius:13px;padding:12px}article{display:grid;grid-template-columns:${i?'1fr 1fr':'1fr'};gap:9px}div{display:flex;align-items:center;justify-content:space-between}span{display:block;line-height:1.6}em{font-style:normal;color:#bdef92;font-weight:700}section small{color:#c0dace}article div{flex-direction:${i?'column':'row'};align-items:${i?'start':'center'};padding:6px}strong{font-size:18px}hr{border:0;border-top:1px dashed #83a09b;margin:9px 0}ins{background:#c6f199;color:#113f36;text-decoration:none;padding:12px;border-radius:8px;font-weight:bold}aside>div{padding-block:9px;border-bottom:1px solid #cad2cb}
</style>
<header>March studio receipts <span>↶ &ensp; ⋮</span></header>
<section>
<article><div><span><small>PAY-903</small><br>Ari Lee</span><span><strong>$0.00</strong><br><small>Available</small></span></div><div><span><small>INV-2403</small><br>Workshop</span><span><strong>$60.00</strong><br><small>Owed</small></span></div></article><hr><div><span><em>✓ $200.00 allocated</em><br><small>Ari Lee · Workshop</small></span><ins>Undo</ins></div></section>
<aside><b>Invoices</b> &emsp; <small>All &emsp; Open &emsp; Paid</small>
<div><span>Ari Lee · Print edition<br><small>INV-2402</small></span><b>$175.00</b></div>
<div><span>Ari Lee · Workshop<br><small>INV-2403 · Partial</small></span><b>$60.00</b></div>
<div><span>Côte Studio · Window lettering<br><small>INV-2404</small></span><b>$338.75</b></div></aside>`);
await p.screenshot({path:'output/concept'+i+'.png'})}
}finally{await b.close()}})()
