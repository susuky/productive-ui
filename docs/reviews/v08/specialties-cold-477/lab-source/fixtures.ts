import native from './native-fixture.json';
export type LabState = { id:string; label:string; group:string };
export const states:LabState[] = [
 {id:'ordinary',label:'38 篇筆記',group:'資料'},
 {id:'empty',label:'空集合',group:'資料'},
 {id:'one',label:'一篇未命名筆記',group:'資料'},
 {id:'large',label:'380 篇筆記',group:'資料'},
 {id:'search',label:'搜尋結果',group:'資料'},
 {id:'no-results',label:'沒有搜尋結果',group:'資料'},
 {id:'boot-loading',label:'開啟工作區中',group:'載入'},
 {id:'boot-error',label:'工作區讀取失敗',group:'載入'},
 {id:'search-loading',label:'搜尋中',group:'載入'},
 {id:'request-error',label:'搜尋失敗',group:'載入'},
 {id:'page-loading',label:'載入下一頁',group:'載入'},
 {id:'page-error',label:'下一頁失敗，保留已載入筆記',group:'載入'},
 {id:'selection-empty',label:'選取模式，尚未勾選',group:'操作'},
 {id:'selection-some',label:'已選取兩篇',group:'操作'},
 {id:'trash',label:'垃圾桶',group:'操作'},
 {id:'source-pages',label:'來源頁面清單',group:'操作'},
 {id:'access',label:'工作區存取碼',group:'存取'}
];
export const scenarios = [
 {id:'empty',label:'空集合',constraint:'0 篇 · 320 px',width:320},
 {id:'one',label:'一篇未命名筆記',constraint:'空標題與摘要 · 320 px',width:320},
 {id:'ordinary',label:'實際匯入的集合',constraint:'38 篇完整清單回應 · 1024 px',width:1024},
 {id:'long-text',label:'長標題與分段內容',constraint:'長標題；摘要依來源上限 180 字元 · 320 px',width:320},
 {id:'unbroken',label:'沒有斷點的來源名稱',constraint:'URL 形狀的長標題與 180 字元摘要 · 320 px',width:320},
 {id:'languages',label:'不同書寫系統',constraint:'Emoji、重音、泰文、阿拉伯文、混合方向 · 390 px',width:390},
 {id:'metadata',label:'不齊的中繼資料',constraint:'長筆記本名稱、空日期與三種既有格式 · 768 px',width:768},
 {id:'large',label:'十倍數量',constraint:'380 篇；使用真實虛擬清單 · 390 px',width:390},
 {id:'squeezed',label:'被相鄰內容擠壓',constraint:'500 px flex 容器；180 px 相鄰區塊；集合 320 px',width:320,sibling:true},
 {id:'wide',label:'寬容器',constraint:'38 篇 · 1280 px',width:1280},
 {id:'search',label:'搜尋結果的完整脈絡',constraint:'真實 match_excerpt 邊界 · 390 px',width:390},
 {id:'request-error',label:'讀取失敗',constraint:'真實錯誤分支與重試 · 320 px',width:320}
];
const clone=<T,>(value:T):T=>structuredClone(value);
const first:any=native.details[0];
function authored(id:string,title:string,text:string,extra:any={}){
 const result:any={...clone(first),id:'lab-'+id,title,excerpt:text.slice(0,180),notebook_id:'inbox',favorite:false,trashed:false,
  created_at:'2026-12-10T09:00:00.000Z',updated_at:'2026-12-10T09:00:00.000Z',
  content:{blocks:[{id:'block-'+id,type:'paragraph',props:{textColor:'default',backgroundColor:'default',textAlignment:'left'},content:[{type:'text',text,styles:{}}],children:[]}]},...extra};
 delete result.yjs_state;delete result.list_created_at;delete result.list_updated_at;return result;
}
const paragraph='河岸修繕工作坊的下一班先檢查入口，再確認排隊位置。若雨勢改變，請保留原來的觀察記錄，另加一行說明時間、原因與接續人選。\n\n工具交接先核對借還表，再邀請參與者描述使用方式。未回答的問題留在同一份筆記，讓接班的人繼續完成。';
export function fixture(id:string){
 let notes:any[]=clone(native.list.notes), details:any[]=clone(native.details),books:any[]=clone(native.bootstrap.notebooks),total=notes.length;
 if(id==='empty')notes=[];
 if(id==='one')notes=[authored('untitled','','')];
 if(id==='long-text')notes=[authored('long','河岸修繕工作坊｜入口分流、雨天候位與工具借還的現場觀察：在下一班接手前，逐一說明每個轉角發生的等待、參與者當時看到的資訊，以及需要繼續追問的原因。這份標題保留作者的完整語意，供晚班同事辨認。',paragraph),...notes.slice(0,2)];
 if(id==='unbroken')notes=[authored('url','https://research.example.org/fieldwork/'+('riversidewaitingareaandtoolhandover'.repeat(8)),('https://research.example.org/observations/'+('nextshiftentry'.repeat(16))))];
 if(id==='languages')notes=[
  authored('emoji','🧰🌧️ 工具與雨天：下一班的交接',paragraph),
  authored('accent','Café, naïve façade — rôle de l’entrée','Réviser la signalétique avant le prochain atelier. L’équipe reprend les observations sans effacer les questions.'),
  authored('thai','บันทึกการสังเกตพื้นที่รอและทางเข้าเวิร์กช็อป','ตรวจสอบทางเข้าก่อนเริ่มกิจกรรม แล้วบันทึกเวลาที่ผู้เข้าร่วมต้องรอและเหตุผลที่หยุดพัก'),
  authored('arabic','ملاحظات المدخل ومنطقة الانتظار','مراجعة اللافتات عند المدخل، ثم تسجيل سبب الانتظار والأسئلة التي تحتاج إلى متابعة.'),
  authored('mixed','ورشة Riverbank 2026 — 入口 A / ١٢:٣٠','下一班接續：تسجيل الملاحظات مع الفريق — keep the question with its source.')
 ];
 if(id==='metadata'){
  const book={id:'lab-long-book',name:'十二月河岸工作坊與跨班交接觀察資料｜現場安排、參與者回訪、借還紀錄及長期追蹤',parent_id:null,workspace_id:first.workspace_id,position:99};books.push(book);
  notes=[authored('meta-1','沒有日期的現場補記',paragraph,{created_at:'',updated_at:'',notebook_id:book.id}),authored('meta-2','晚班交接記錄',paragraph,{kind:'markdown',content:{markdown:paragraph},notebook_id:book.id}),authored('meta-3','入口動線白板','入口、報到桌、雨棚與工具台的位置。',{kind:'canvas',content:{elements:[],appState:{},files:{}},notebook_id:book.id})];
 }
 if(['large','page-loading','page-error'].includes(id))notes=Array.from({length:380},(_,i)=>({...clone(native.list.notes[i%38]),id:'lab-copy-'+i,title:native.list.notes[i%38].title+' · 第 '+(Math.floor(i/38)+1)+' 次接續'}));
 if(id==='trash')notes=notes.slice(0,4).map(n=>({...n,trashed:true}));
 if(id==='source-pages'){
  notes=notes.slice(0,4).map(n=>({...n,notebook_id:'lab-source',parentPageId:null,notionRole:'page'}));
  books.push({id:'lab-source',name:'河岸工作坊來源頁',parent_id:null,workspace_id:first.workspace_id,position:100,page:{id:'lab-source-page',title:'河岸工作坊來源頁',kind:'document'},rootPages:notes.map(n=>({id:n.id,title:n.title,kind:n.kind}))});
 }
 if(['search','no-results','search-loading','request-error'].includes(id))details.push(authored('search-result','河岸工作坊｜雨天入口的下一個問題',paragraph));
 if(!['ordinary','wide','squeezed'].includes(id))details=[...details,...notes.filter(n=>!details.some(d=>d.id===n.id))];
 total=notes.length;const initial=['page-loading','page-error'].includes(id)?notes.slice(0,20):notes;
 const bootstrap:any={...clone(native.bootstrap),notes:initial,notebooks:books,settings:{...clone(native.bootstrap.settings),displayName:'現場工作者'},counts:{...native.bootstrap.counts,all:total,pages:total,trash:id==='trash'?total:0},authMethod:'token'};
 return {id,notes,details,books,total,bootstrap};
}
