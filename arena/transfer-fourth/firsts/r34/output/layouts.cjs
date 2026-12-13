const sample=require('../input/samples/round.json');
const entries=sample.points.map(({name,x,y,note,done,id},i)=>'<section class="'+(i===3?'chosen':'')+'"><b>'+(i+1)+'　'+name+'</b><i style="float:right">'+(done?'✓':'○')+'</i><small>X '+x+'　Y '+y+'</small>'+(i===3?'<div class="fields"><small>備註</small><div>'+note+'</div><button>編輯巡點</button></div>':'')+'</section>').join('');
require('./testbase.cjs')(async(browser,url)=>{
for(let [width,height] of [[1200,720],[375,615]]){
const pg=await browser.newPage({viewport:{width,height}});
await pg.goto(url);
await pg.evaluate(({entries})=>{
document.querySelector('header').innerHTML='<h1>海風展館</h1>巡點記錄<input type=button value="匯入" style="margin-left:auto"><input type=button value="匯出">';
document.body.insertAdjacentHTML('beforeend','<aside><h2>巡點清單　2/6 <button>＋ 新增巡點</button></h2>'+entries+'</aside>');
document.querySelector('#map').innerHTML='<img src="floor.svg"><div class="pin">3</div><div class="pin last">4</div>';
}, {entries});
await pg.addStyleTag({content:`
body{display:grid;grid-template-columns:1fr 320px;grid-template-rows:54px 1fr;background:#edeee8}
header{grid-column:1/-1;border-bottom:1px solid #bbb;min-height:0}#map{position:relative;background:#edeee8}#map img{width:100%;height:100%;object-fit:contain}
aside{background:white;overflow:auto}h2{font-size:17px;padding:0 16px} section{border-top:1px solid #dde;padding:16px} .chosen{background:#e3f2ee}small{display:block;color:#405353}.fields{margin:10px 0 0;line-height:1.8}.fields div{background:white;padding:4px 8px}
button,.pin{background:#075f5d;color:white;border:none}.pin{position:absolute;left:34%;top:20%;padding:6px 10px;border-radius:20px}.pin.last{left:43%;top:28%;background:#d75d33}
@media(max-width:650px){body{display:grid;grid-template-columns:1fr;grid-template-rows:58px 46% minmax(0,1fr)}header{padding:0 8px;gap:6px}h1{font-size:17px}section{padding:10px}h2{margin:7px}}
`});
for(const mode of ['inline','popup']){
if(mode==='popup')await pg.evaluate(()=>{
const fields=document.querySelector('.fields');fields.prepend('04　A-12');fields.style.cssText='position:absolute;width:170px;background:white;box-shadow:0px 3px 12px #0003;border-radius:8px;top:30%;left:44%;font:15px system-ui;padding:14px;line-height:2';document.querySelector('#map').append(fields);
});
await pg.evaluate(()=>document.querySelector('.chosen').scrollIntoView({block:'nearest'}));
await pg.screenshot({path:'output/'+mode+width+'.jpg',quality:70})
}
await pg.close()
}
})
