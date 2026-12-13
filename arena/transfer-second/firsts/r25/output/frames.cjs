const { chromium } = require('playwright');
(async()=>{
 const browser = await chromium.launch({args:['--disable-gpu']});
 try {
 const page=await browser.newPage({viewport:{width:660,height:490}});
 const rows=[['Lucas Kao','East · S010','00:37.00'],['Ethan Lee','West · S006','00:35.60'],['Mila Wong','East · S003','00:34.20'],['Zoe Wang','West · S011','00:34.75'],['Ava Chen','South · S007','00:36.15'],['Leo Yang','South · S012','NT']];
 await page.setContent(`<style>*{box-sizing:border-box}body{display:flex;gap:16px;font:15px Arial;color:#0a2546;background:#e9f2f8}section{background:white;width:310px}h1{background:#08399d;color:white;padding:14px;margin:0}h2{margin:15px 14px 9px;font-size:19px}div{display:flex;gap:12px;align-items:center;padding:10px;border-top:1px solid #d4ddea}strong{display:grid;place-items:center;background:#094cd6;color:white;height:34px;width:34px;border-radius:4px;font:italic 900 20px Arial}small{display:block;color:#435a72;font-weight:400;margin-top:4px}code{margin-left:auto}article{display:grid;grid-template-columns:repeat(2,1fr)}article div{display:grid;gap:4px;justify-content:center;border-left:4px dotted #8aa3dd;background:#f0f9ff}article strong{background:#0b3455;color:#ffdb41}</style>`+
 ['main','article'].map(type=>'<section><h1>50 m Freestyle</h1><h2>Heat 1</h2><'+type+'>'+rows.map(([n,t,s],i)=>'<div><strong>'+(i+1)+'</strong><b>'+n+'<small>'+t+'</small></b><code>'+s+'</code></div>').join('')+'</'+type+'></section>').join(''));
 await page.screenshot({path:'output/frames.png'});
 } finally {await browser.close()}
})();
