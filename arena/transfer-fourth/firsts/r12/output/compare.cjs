const fs=require('fs'),sample=require('../input/samples/round.json');
const styles=`
*{box-sizing:border-box}body{margin:0;font:16px system-ui;color:#203841;background:#aaa;display:grid;grid-template-columns:1030px 360px;gap:6px}
section{background:#fff;position:relative;height:570px}
header{height:60px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;font-weight:700}
aside{position:absolute;inset:60px auto 0 0;width:300px;background:#fff}
main{position:absolute;inset:60px 0 0 300px;background:#ebeae3 url(../site/floor.svg) center/contain no-repeat}
div{border-top:1px solid #dde2df;padding:10px 14px}b,i{background:#244855;color:white;border-radius:50%;padding:5px 9px;font:700 14px system-ui;display:inline-block}
i{position:absolute;box-shadow:0 0 0 3px white}
span{float:right;color:#02695e;}small{color:#526868;margin-left:32px;display:block}
.active{background:#e1f5ef;border-left:4px solid #02816f}
em{font-style:normal;color:#fff;background:#007160;padding:8px 12px;border-radius:7px}
.phone main{inset:60px 0 260px}.phone aside{inset:auto 0 0;width:auto;height:260px;overflow:auto}
.done{background:#02755f}
.A main{left:0}
.A aside{inset:90px auto auto 20px;box-shadow:0 3px 24px #10284044}
.A.phone aside{inset:auto 8px 5px;height:224px}
.A header{background:#173542;color:#fff}
.A.phone main{inset:60px 0 120px}
`;
let html='<meta charset=utf-8><style>'+styles+'</style>';
for(const layout of ['A','B'])for(const w of ['desk','phone']){
 const points=sample.points;
 html+='<section class="'+w+' '+layout+'"><header>海風展館  ︱ 巡點 <em>＋ 新增巡點</em> 匯入　交接</header><main>'+points.map((p,i)=>'<i style="left:'+(p.x/9+(i===2?-6:0))+'%;top:'+(100-p.y/6)+'%" class="'+(p.done?'done':'')+'">'+(i+1)+'</i>').join('')+'</main><aside><div>巡點清單<span>2 / 6 完成</span></div>'+points.map((p,i)=>'<div class="'+(i===3?'active':'')+'"><b class="'+(p.done?'done':'')+'">'+(i+1)+'</b> '+p.name+'<span>'+(p.done?'☑':'☐')+'</span><small>'+p.note+'</small>'+(i===3?'<small>X '+p.x+'　Y '+p.y+'　編輯</small>':'')+'</div>').join('')+'</aside></section>';
}
fs.writeFileSync('output/compare.html',html);
require('./browser.cjs')(async page=>{const p=await page(1396,1146,'output/compare.html');await p.screenshot({path:'output/options.png'})});
