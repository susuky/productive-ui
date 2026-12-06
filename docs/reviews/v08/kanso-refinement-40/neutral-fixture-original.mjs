import { pathToFileURL } from 'node:url';
const { startKanso } = await import(pathToFileURL((process.env.KANSO_REVIEW_SOURCE || '/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/source-frozen') + '/server/index.mjs'));
import { mkdir, readFile, writeFile } from 'node:fs/promises';
delete process.env.KANSO_ACCESS_TOKEN;
process.env.KANSO_V08_DATA ||= '/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/neutral-fresh-data';
process.env.KANSO_DIST_DIR=process.env.KANSO_V08_DIST || '/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/dist-candidate-02';
const app=await startKanso({dataDir:process.env.KANSO_V08_DATA || '/home/nvidia/ping/productive-ui/.artifacts/kanso-refinement-36/neutral-fresh-data',host:'127.0.0.1',port:Number(process.env.KANSO_V08_PORT || 20010),previewPort:Number(process.env.KANSO_V08_PREVIEW || 20011),seed:false});
const titles=[
['attention','潮汐觀測：把訊號放回脈絡','機器學習','潮位的變化包含週期、風場與測量誤差。先比較相同時間窗，再分辨異常訊號。'],
['retrieval','學習之後，留下可以提問的筆記','學習方法','真正有用的筆記，是下次遇見問題時能重新啟動思考的線索。用主動提取測試自己的理解。'],
['cache','海岸資料的取樣策略','系統設計','密集取樣保留短時變化，稀疏取樣讓長期趨勢清楚。以觀測目標決定記錄間隔。'],
['squat','深蹲：從腳底到槓鈴的力量路徑','訓練研究','穩定來自力量的傳遞。把腳掌壓力、軀幹張力與槓路放在同一張圖裡觀察。'],
['spaced','測站校正與交叉比對','學習方法','每週交換感測器的位置，區分儀器偏移與測站差異。保留校正前後兩組讀數。'],
['transformer','Transformer：從序列到關係','機器學習','位置、注意力與殘差路徑如何一起工作。'],
['consistency','一致性模型的日常例子','系統設計','從共同編輯一份文件理解因果順序、衝突與合併。'],
['overload','漸進超負荷與疲勞管理','訓練研究','訓練量的增加，需要以可恢復的表現作為回饋。'],
['softmax','Softmax 溫度與信心','機器學習','調整溫度，觀察機率分布的集中與分散。'],
['writing','把想法寫成可以行動的問題','學習方法','先寫下問題的限制、已知證據與下一個可做的小實驗。'],
['queue','佇列與反壓','系統設計','當工作進來的速度超過處理速度，系統需要表達容量。'],
['bench','臥推的觸胸點與槓路','訓練研究','用一致的觸胸位置建立可以比較的每一次動作。']];
const books=new Map();
for(const name of [...new Set(titles.map(x=>x[2]))]) {const id='v12-book-'+books.size; books.set(name,id); if(!app.ctx.db.prepare('select id from notebooks where id=?').get(id)) app.ctx.createNotebook({id,name,position:books.size});}
for(let i=0;i<titles.length;i++){
 const [key,title,book,excerpt]=titles[i], id='v12-'+key;
 if(app.ctx.db.prepare('select id from notes where id=?').get(id))continue;
 const blocks=[{id:key+'-intro',type:'paragraph',content:excerpt},{id:key+'-question',type:'heading',props:{level:2},content:'設計可重做的觀測'},{id:key+'-body',type:'paragraph',content:'固定時間窗與取樣位置，記錄環境條件。先重做一次觀測，再決定下一步調整。'},{id:key+'-todo',type:'checkListItem',props:{checked:false},content:'寫下一個可以重做的例子'}];
 if(i===0)for(let j=1;j<=45;j++)blocks.push({id:'long-heading-'+j,type:'heading',props:{level:2},content:'觀測 '+String(j).padStart(2,'0')+'：'+(j===35?'校正季節偏差':'比較測站與潮位變化')},{id:'long-text-'+j,type:'paragraph',content:('同時比較港內與外海的讀數，記下風速、降雨與測量時間。把觀測條件放在數據旁邊，才能重現每一個判斷。 ').repeat(5)});
 app.ctx.createNote({id,title,notebook_id:books.get(book),kind:'document',tags:[book,i%2?'概念':'研究筆記'],favorite:i===0||i===2,content:{blocks}});
 const date=new Date(Date.UTC(2026,11,4,8)-i*3600000).toISOString(); app.ctx.db.prepare('update notes set updated_at=?, created_at=? where id=?').run(date,date,id);
}
for(let i=0;i<titles.length-1;i++){const source='v12-'+titles[i][0],target='v12-'+titles[i+1][0];app.ctx.createLink({source,target,type:'references',origin:'manual'});}
if(!app.ctx.db.prepare('select id from notes where id=?').get('v12-canvas'))app.ctx.createNote({id:'v12-canvas',title:'潮汐研究地圖',kind:'canvas',notebook_id:books.get('學習方法'),content:process.env.KANSO_V12_CANVAS ? JSON.parse(await readFile(process.env.KANSO_V12_CANVAS,'utf8')) : {elements:[],appState:{},files:{}}});
if(!app.ctx.db.prepare('select id from notes where id=?').get('v12-db'))app.ctx.createNote({id:'v12-db',title:'閱讀清單',kind:'database',notebook_id:books.get('學習方法'),content:{properties:[{id:'title',name:'名稱',type:'title'},{id:'status',name:'進度',type:'select',options:['閱讀中','待讀']}],rows:[{id:'r1',title:'潮汐觀測：把訊號放回脈絡',noteId:'v12-attention',values:{status:'閱讀中'}},{id:'r2',title:'學習之後，留下可以提問的筆記',noteId:'v12-retrieval',values:{status:'待讀'}}],views:[{id:'table',name:'全部',type:'table'}]}});
for (const [id,date] of [['v12-canvas','2026-12-04T09:00:00.000Z'],['v12-db','2026-12-04T08:30:00.000Z']]) app.ctx.db.prepare('update notes set created_at=?, updated_at=? where id=?').run(date,date,id);
await writeFile(process.env.KANSO_V08_DATA+'/fixture.json',JSON.stringify({port:app.port,previewPort:app.previewPort,notes:titles.map(t=>({id:'v12-'+t[0],title:t[1]}))},null,2));
console.log('KANSO_V12_FIXTURE http://127.0.0.1:'+app.port);
for(const s of ['SIGTERM','SIGINT'])process.on(s,async()=>{await app.close();process.exit(0);});
