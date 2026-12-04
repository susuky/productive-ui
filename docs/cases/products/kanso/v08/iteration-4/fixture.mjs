import {mkdir} from "node:fs/promises";
import {startKanso} from "/home/nvidia/ping/kanso/server/index.mjs";
delete process.env.KANSO_ACCESS_TOKEN;
const dir="/tmp/kanso-v08/iteration4-controls-data";
await mkdir(dir,{recursive:true});
const app=await startKanso({dataDir:dir,host:"127.0.0.1",port:4350,previewPort:4351,seed:false});
let seeded=false;try {seeded=!!app.ctx.getNote("controls-attention");} catch {}
if(!seeded) {
app.ctx.createNotebook({id:"controls-research",name:"研究"});
const blocks=[{id:"controls-intro",type:"paragraph",content:"Query、Key 與 Value 把問題與脈絡連在一起。理解注意力，從一個可以親手算的例子開始。"}];
for(let i=1;i<=45;i++)blocks.push({id:"controls-h"+i,type:"heading",props:{level:2},content:"研究筆記 "+i+"：比較不同的資訊路徑"},{id:"controls-p"+i,type:"paragraph",content:"把問題和證據連在一起，留下下一次思考可以重新開始的地方。".repeat(6)});
app.ctx.createNote({id:"controls-attention",title:"Attention：讓資訊找到彼此",kind:"document",notebook_id:"controls-research",tags:["機器學習","研究筆記"],favorite:true,content:{blocks}});
app.ctx.createNote({id:"controls-cache",title:"快取不是越多越好",kind:"document",notebook_id:"controls-research",content:{blocks:[{id:"controls-cache-body",type:"paragraph",content:"以讀取工作負載決定需要保留的資訊。"}]}});
app.ctx.createNote({id:"controls-canvas",title:"研究地圖",kind:"canvas",notebook_id:"controls-research",content:{elements:[],appState:{},files:{}}});
}
console.log("CONTROLS_FIXTURE_READY http://127.0.0.1:"+app.port);
for(const signal of ["SIGTERM","SIGINT"])process.on(signal,async()=>{await app.close();process.exit(0);});
