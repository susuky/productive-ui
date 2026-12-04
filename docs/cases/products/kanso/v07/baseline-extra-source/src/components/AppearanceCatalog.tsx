import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Search, Shuffle, ChevronDown } from "lucide-react";
import { recentAppearance, vectorSelection } from "../lib/appearanceRecent";

type Kind = "emoji" | "icons";
type EmojiRow = [string,string,number,string,string[]?];
type VectorRow = [string,string[],string,string,string];
type Item = { id:string; label:string; group:string; groups:string[]; search:string; emoji?:string; variants?:string[]; fill?:string; regular?:string };
const emojiGroups: [string,string][] = [
  ["0","表情"],["1","人物"],["3","動植物"],["4","食物飲品"],["5","交通地點"],["6","活動"],["7","物品"],["8","符號"],["9","旗幟"]
];
const vectorGroups: [string,string][] = [
  ["people","人物"],["nature","自然"],["weather","天氣"],["objects","物品"],["office","工作與學習"],["editor","編輯"],["technology & development","程式與科技"],["design","設計"],["communications","通訊"],["media","媒體"],["health & wellness","健康與運動"],["finances","金融"],["commerce","購物"],["maps & travel","地圖與交通"],["games","遊戲"],["system","系統"],["arrows","箭頭"],["brands","品牌"]
];
const commonEmoji: [string,string][] = [
  ["📝","筆記"],["📚","書籍"],["📖","閱讀"],["📌","圖釘"],["📅","日曆"],["✅","完成"],["💡","想法"],["💻","程式"],["🧠","學習"],["🧪","實驗"],["🔬","科學"],["🎓","課程"],["💰","金錢"],["💳","支出"],["📊","圖表"],["🎯","目標"],["💼","工作"],["🏠","生活"],["🌱","成長"],["🍃","葉子"],["🌸","花"],["☀️","太陽"],["🌙","月亮"],["⭐","星星"],["❤️","愛心"],["☕","咖啡"],["🍎","飲食"],["🏋️","運動"],["🧘","冥想"],["🎵","音樂"],["🎨","藝術"],["📷","照片"],["✈️","旅行"],["🗺️","地圖"],["🌍","世界"],["🧭","方向"],["🔖","書籤"],["📁","資料夾"],["🔧","工具"],["🔗","連結"],["🪴","植物"],["🐈","貓"]
];
const commonVectors: [string,string][] = [
  ["house","首頁"],["note","筆記"],["book-open","書籍"],["bookmark-simple","書籤"],["folder","資料夾"],["code","程式"],["graduation-cap","課程"],["lightbulb","想法"],["briefcase","工作"],["calendar","日曆"],["check-square","完成"],["target","目標"],["wallet","錢包"],["credit-card","信用卡"],["heart","愛心"],["star","星星"],["leaf","葉子"],["sun","太陽"],["moon","月亮"],["coffee","咖啡"],["barbell","運動"],["music-notes","音樂"],["camera","相機"],["globe","世界"],["compass","方向"],["image","圖片"],["chart-bar","圖表"],["table","表格"],["database","資料庫"],["shopping-cart","購物"],["magnifying-glass","搜尋"],["pencil","鉛筆"],["flask","實驗"],["brain","大腦"],["rocket","火箭"],["robot","機器人"],["gear","設定"],["clock","時鐘"],["tag","標籤"],["airplane","飛機"],["map-pin","位置"],["car","汽車"],["trophy","獎盃"],["cat","貓"]
];
const aliases: Record<string,string> = {
  house:"家 住宅 主頁", home:"家 主頁", book:"書 書籍 閱讀", note:"筆記 便條", file:"檔案 文件", folder:"資料夾", archive:"封存", calendar:"日期 日曆 行事曆", clock:"時間 時鐘", money:"金錢 金融", cash:"現金", wallet:"錢包 費用", credit:"信用卡 支出 消費", bank:"銀行", coins:"硬幣", chart:"圖表 分析 統計", graph:"圖表 關係", trend:"趨勢", database:"資料庫", table:"表格", spreadsheet:"試算表", code:"程式 程式碼", terminal:"終端 指令", cpu:"處理器", computer:"電腦", laptop:"筆電", robot:"機器人 AI 人工智慧", brain:"腦 思考", graduation:"畢業 課程", student:"學生", school:"學校", chalkboard:"教學 黑板", microscope:"顯微鏡", flask:"實驗 化學", test:"測試 實驗", math:"數學", calculator:"計算機", lightbulb:"燈泡 想法", pen:"筆", pencil:"鉛筆 編輯", paper:"論文 紙", clipboard:"剪貼簿 清單", list:"清單", check:"完成 打勾", task:"任務 待辦", target:"目標", trophy:"獎盃 比賽", medal:"獎牌", barbell:"槓鈴 健力 重訓 深蹲 硬舉 臥推", dumbbell:"啞鈴 健身 重訓", fitness:"健身 運動", heart:"心 心率 愛心", pulse:"脈搏 心率", bed:"睡眠 床", moon:"月亮 睡眠", sun:"太陽", leaf:"葉子 植物", tree:"樹", flower:"花", plant:"植物", cat:"貓", dog:"狗", fish:"魚", coffee:"咖啡 飲料", cup:"杯子", fork:"餐具 叉子", food:"食物 飲食", bowl:"碗", burger:"漢堡", pizza:"披薩", shopping:"購物", cart:"購物車", store:"商店", bag:"袋子", camera:"相機 照片", image:"圖片", video:"影片", music:"音樂", headphone:"耳機", airplane:"飛機 旅行", train:"火車", car:"汽車", bicycle:"自行車", map:"地圖", compass:"方向", globe:"地球 世界", pin:"圖釘 位置", star:"星星 收藏", chat:"聊天 訊息", envelope:"信件 電郵", bell:"鈴鐺 通知", phone:"電話", user:"使用者 人員", people:"人 人物", users:"團隊 群組", briefcase:"工作 公事包", gear:"設定 齒輪", wrench:"工具 扳手", search:"搜尋 查找", magnifying:"搜尋 放大鏡", arrow:"箭頭", shield:"安全 盾牌", lock:"鎖 安全", key:"鑰匙", cloud:"雲端", download:"下載", upload:"上傳", link:"連結", wifi:"網路", flag:"旗幟", game:"遊戲", puzzle:"拼圖", github:"程式 GitHub"
};
const palette = [
  ["深灰","#555555"],["淺灰","#a3a3a3"],["棕色","#946a54"],["橙色","#d9822b"],["黃色","#c99b2c"],["綠色","#358460"],["藍色","#347bb7"],["紫色","#8a5db3"],["粉色","#c04d89"],["紅色","#c94848"]
];
const tones = ["","🏻","🏼","🏽","🏾","🏿"];
const cleanEmoji=(value:string)=>value.replace(/\uFE0F/g,"");
const normalizeSearch=(value:string)=>value.toLowerCase().replaceAll("臺","台");
const commonEmojiLabels=new Map(commonEmoji.map(([unicode,label])=>[cleanEmoji(unicode),label]));
const commonVectorLabels=new Map(commonVectors);
const makeVectorValue=(item:Item,weight:"fill"|"regular",color:string)=>
  "data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="'+color+'" data-kanso-icon="'+item.id+'" data-kanso-weight="'+weight+'">'+item[weight]+'</svg>');
function emojiVariant(item:Item,tone:string) {
  if(!tone)return item.emoji!;
  return item.variants?.find(variant=>{
    const modifiers=variant.match(/[\u{1F3FB}-\u{1F3FF}]/gu)||[];
    return modifiers.length>0&&modifiers.every(value=>value===tone);
  })||item.emoji!;
}
const cache: Partial<Record<Kind,Item[]>>={};
async function loadItems(kind:Kind):Promise<Item[]> {
  if(cache[kind])return cache[kind]!;
  let items:Item[];
  if(kind==="emoji"){
    const rows=(await import("../assets/appearance/emoji.json")).default as EmojiRow[];
    items=rows.map(([emoji,label,group,tags,variants])=>({id:cleanEmoji(emoji),emoji,label:commonEmojiLabels.get(cleanEmoji(emoji))||label,group:String(group),groups:[String(group)],search:normalizeSearch([label,tags,emoji,commonEmojiLabels.get(cleanEmoji(emoji))].filter(Boolean).join(" ")),variants}));
  }else{
    const rows=(await import("../assets/appearance/vectors.json")).default as VectorRow[];
    const known=new Map(vectorGroups.map(([id,name])=>[id,name]));
    items=rows.map(([id,groups,tags,fill,regular])=>{
      const extra=[...new Set(id.split("-").concat(tags.toLowerCase().split(/[ ,]+/)).map(word=>aliases[word]).filter(Boolean))].join(" ");
      const label=commonVectorLabels.get(id)||id.replaceAll("-"," ");
      return {id,label,group:groups[0],groups,search:normalizeSearch([id,id.replaceAll("-"," "),label,tags,extra,...groups.map(key=>known.get(key))].filter(Boolean).join(" ")),fill,regular};
    }).sort((a,b)=>vectorGroups.findIndex(([id])=>id===a.group)-vectorGroups.findIndex(([id])=>id===b.group)||a.id.localeCompare(b.id));
  }
  cache[kind]=items;return items;
}
type CatalogSection={key:string;name:string;items:Item[]};
type CatalogRow={key:string;top:number;height:number;title?:string;items?:Item[]};

const CatalogIconRow=memo(function CatalogIconRow({row,columns,kind,weight,color,tone,selected,onPick}:{
  row:CatalogRow;columns:number;kind:Kind;weight:"fill"|"regular";color:string;tone:string;selected?:string;onPick:(item:Item)=>void;
}){
  if(row.title!==undefined)return <h3 className="appearance-virtual-heading" style={{top:row.top,height:row.height}}>{row.title}</h3>;
  return <div className="appearance-icon-grid appearance-virtual-row" style={{top:row.top,height:row.height,gridTemplateColumns:"repeat("+columns+",minmax(0,1fr))"}}>
    {row.items!.map(item=>{
      const actual=kind==="emoji"?emojiVariant(item,tone):"";
      return <button type="button" key={item.id} title={item.label} aria-label={item.label} aria-pressed={kind==="emoji"?cleanEmoji(actual)===selected:item.id===selected} onClick={()=>onPick(item)}>
        {kind==="emoji"?actual:<svg aria-hidden="true" viewBox="0 0 256 256" width="23" height="23" fill={color} dangerouslySetInnerHTML={{__html:item[weight]!}}/>}
      </button>;
    })}
  </div>;
});

function CatalogViewport({scroll,sections,kind,weight,color,tone,selected,onPick,loading,error}:{
  scroll:RefObject<HTMLDivElement|null>;sections:CatalogSection[];kind:Kind;weight:"fill"|"regular";color:string;tone:string;selected?:string;
  onPick:(item:Item)=>void;loading:boolean;error:string;
}){
  const [size,setSize]=useState({width:480,height:350});
  const [range,setRange]=useState({start:0,end:20});
  const frame=useRef(0);
  // Fixed row geometry gives the full catalogue a stable scrollbar. Only
  // the rows around the viewport are mounted, regardless of scroll depth.
  const columns=Math.max(1,Math.floor((size.width+3)/38));
  const rowHeight=columns<9?44:40;
  const layout=useMemo(()=>{
    const rows:CatalogRow[]=[];let top=0;
    for(const section of sections){
      if(!section.items.length)continue;
      if(section.name){rows.push({key:section.key+":title",top,height:28,title:section.name});top+=28;}
      for(let start=0;start<section.items.length;start+=columns){
        rows.push({key:section.key+":"+start,top,height:rowHeight,items:section.items.slice(start,start+columns)});
        top+=rowHeight;
      }
      top+=6;
    }
    return {rows,height:top};
  },[sections,columns,rowHeight]);
  const update=useCallback(()=>{
    const node=scroll.current;if(!node)return;
    const margin=rowHeight*4;
    const top=Math.max(0,node.scrollTop-margin),bottom=node.scrollTop+node.clientHeight+margin;
    let lo=0,hi=layout.rows.length;
    while(lo<hi){const mid=(lo+hi)>>>1;const row=layout.rows[mid];if(row.top+row.height<=top)lo=mid+1;else hi=mid;}
    const start=lo;let end=start;while(end<layout.rows.length&&layout.rows[end].top<bottom)end++;
    setRange(old=>old.start===start&&old.end===end?old:{start,end});
  },[layout,rowHeight,scroll]);
  useLayoutEffect(()=>{
    const node=scroll.current;if(!node)return;
    const measure=()=>setSize(old=>{
      const width=Math.max(0,node.clientWidth-3),height=node.clientHeight;
      return old.width===width&&old.height===height?old:{width,height};
    });
    measure();const observer=new ResizeObserver(measure);observer.observe(node);
    return()=>observer.disconnect();
  },[scroll]);
  useLayoutEffect(()=>{update();},[update,size.height]);
  useLayoutEffect(()=>()=>{
    if(frame.current)cancelAnimationFrame(frame.current);
  },[]);
  const schedule=()=>{
    if(frame.current)return;
    frame.current=requestAnimationFrame(()=>{frame.current=0;update();});
  };
  return <div className="appearance-catalog-scroll" ref={scroll} tabIndex={0} aria-label="圖示清單" onScroll={schedule}>
    {loading?<div className="appearance-no-results" role="status">載入圖示…</div>:error?<p className="appearance-no-results" role="alert">{error}</p>:
      !layout.rows.length?<p className="appearance-no-results">沒有符合的圖示</p>:
      <div className="appearance-virtual-content" style={{height:layout.height}}>
        {layout.rows.slice(range.start,range.end).map(row=><CatalogIconRow key={row.key} row={row} columns={columns} kind={kind} weight={weight} color={color} tone={tone} selected={selected} onPick={onPick}/>)}
      </div>}
  </div>;
}

export default function AppearanceCatalog({kind,value,onChange,onEnter}:{kind:Kind;value:string;onChange:(next:string)=>void;onEnter:()=>void}){
  const initial=vectorSelection(value);
  const [items,setItems]=useState<Item[]>(()=>cache[kind]||[]),[loading,setLoading]=useState(!cache[kind]),[error,setError]=useState("");
  const [query,setQuery]=useState(""),[group,setGroup]=useState("all");
  const [weight,setWeight]=useState<"fill"|"regular">(initial?.weight||"fill"),[color,setColor]=useState(initial?.color||palette[0][1]),[tone,setTone]=useState("");
  const [recent]=useState(()=>recentAppearance(kind));
  const scroll=useRef<HTMLDivElement>(null),colors=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{let live=true;void loadItems(kind).then(data=>{if(live){setItems(data);setLoading(false);}}).catch(()=>{if(live){setError("圖示載入失敗");setLoading(false);}});return()=>{live=false;};},[kind]);
  const groupList=kind==="emoji"?emojiGroups:vectorGroups;
  const byId=useMemo(()=>new Map(items.map(item=>[item.id,item])),[items]);
  const recentItems=useMemo(()=>{
    const seen=new Set<string>();
    return recent.flatMap(id=>{
      const item=kind==="emoji"?items.find(entry=>entry.id===cleanEmoji(id)||entry.variants?.includes(id)):byId.get(id);
      if(!item||seen.has(item.id))return [];
      seen.add(item.id);return [item];
    });
  },[recent,items,byId,kind]);
  const commonItems=useMemo(()=>{
    const keys=(kind==="emoji"?commonEmoji.map(([id])=>cleanEmoji(id)):commonVectors.map(([id])=>id));
    return keys.flatMap(id=>byId.get(id)?[byId.get(id)!]:[]);
  },[kind,byId]);
  const terms=normalizeSearch(query.trim()).split(/\s+/).filter(Boolean);
  const filtered=useMemo(()=>{
    const base=group==="recent"?recentItems:group==="common"?commonItems:group==="all"?items:items.filter(item=>item.groups.includes(group));
    return terms.length?base.filter(item=>terms.every(term=>item.search.includes(term))):base;
  },[items,group,recentItems,commonItems,query]);
  const sections=useMemo(()=>{
    if(group!=="all"||query.trim())return [{key:"results",name:"",items:filtered}];
    const result:CatalogSection[]=[];
    if(recentItems.length)result.push({key:"recent",name:"最近使用",items:recentItems});
    const common=commonItems.filter(item=>!recentItems.includes(item));
    if(common.length)result.push({key:"common",name:"常用",items:common});
    const fixed=new Set([...recentItems,...common].map(item=>item.id));
    const groups=new Map<string,Item[]>();
    for(const item of filtered){
      if(fixed.has(item.id))continue;
      const row=groups.get(item.group)||[];row.push(item);groups.set(item.group,row);
    }
    const names=new Map(groupList);
    for(const [key,items] of groups)result.push({key,name:names.get(key)||key,items});
    return result;
  },[group,query,filtered,recentItems,commonItems,groupList]);
  const selected=kind==="icons"?vectorSelection(value)?.id:cleanEmoji(value);
  const selectedItem=kind==="icons"?byId.get(selected||""):undefined;
  const selectedEmojiItem=kind==="emoji"?(byId.get(selected||"")||items.find(item=>item.variants?.includes(value))):undefined;
  const exactVariant=selectedEmojiItem?.variants?.includes(value)&&value!==emojiVariant(selectedEmojiItem,tone);
  const pick=useCallback((item:Item)=>{
    onChange(kind==="emoji"?emojiVariant(item,tone):makeVectorValue(item,weight,color));
  },[kind,tone,weight,color,onChange]);
  function setGroupOrQuery(next:string,field:"group"|"query"){
    if(field==="group")setGroup(next);else setQuery(next);
    if(scroll.current)scroll.current.scrollTop=0;
  }
  function changeColor(next:string){
    setColor(next);if(colors.current)colors.current.open=false;
    if(selectedItem)onChange(makeVectorValue(selectedItem,weight,next));
  }
  function changeWeight(){
    const next=weight==="fill"?"regular":"fill";setWeight(next);
    if(selectedItem)onChange(makeVectorValue(selectedItem,next,color));
  }
  function changeTone(next:string){
    setTone(next);
    const item=items.find(entry=>entry.id===selected||entry.variants?.includes(value));
    if(item)onChange(emojiVariant(item,next));
  }
  return <div className="appearance-catalog" data-catalog-count={items.length}>
    <div className="appearance-catalog-toolbar">
      <label className="appearance-search-box"><Search size={16}/><input aria-label={kind==="emoji"?"搜尋 Emoji":"搜尋圖示"} placeholder="搜尋" value={query} onChange={event=>setGroupOrQuery(event.target.value,"query")} /></label>
      <button type="button" className="appearance-random" aria-label="隨機選擇" title="隨機選擇" disabled={!filtered.length} onClick={()=>pick(filtered[Math.floor(Math.random()*filtered.length)])}><Shuffle size={17}/></button>
      {kind==="emoji"?<>
        <select className="appearance-tone" aria-label="Emoji 膚色" title="膚色與變體" value={exactVariant?"variant:"+value:tone} onChange={e=>{const next=e.target.value;if(next.startsWith("variant:"))onChange(next.slice(8));else changeTone(next);}}>{tones.map(t=><option key={t} value={t}>{'✋'+t}</option>)}{!!selectedEmojiItem?.variants?.length&&<optgroup label="此 Emoji 的變體">{selectedEmojiItem.variants.map(variant=><option key={variant} value={"variant:"+variant}>{variant}</option>)}</optgroup>}</select>
        <input className="appearance-direct-emoji" aria-label="Emoji" title="輸入 Emoji" maxLength={64} value={/^(?:https?:|\/|data:)/i.test(value)?"":value} placeholder="Emoji" onChange={e=>onChange(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing){e.preventDefault();onEnter();}}}/>
      </>:<>
        <button type="button" className="appearance-weight" aria-label="切換圖示樣式" title="切換實心或外框" onClick={changeWeight}>{weight==="fill"?"實心":"外框"}</button>
        <details ref={colors} className="appearance-colors"><summary aria-label="選擇圖示顏色" title="選擇圖示顏色"><i style={{backgroundColor:color}}/><ChevronDown size={12}/></summary>
          <div className="appearance-color-grid">{palette.map(([label,hex])=><button type="button" key={hex} aria-label={label} title={label} aria-pressed={color===hex} onClick={()=>changeColor(hex)}><i style={{backgroundColor:hex}}/></button>)}</div>
        </details>
      </>}
    </div>
    <CatalogViewport scroll={scroll} sections={sections} kind={kind} weight={weight} color={color} tone={tone}
      selected={selected} onPick={pick} loading={loading} error={error}/>
    <div className="appearance-catalog-footer">
      <select aria-label="圖示分類" value={group} onChange={e=>setGroupOrQuery(e.target.value,"group")}>
        <option value="all">全部分類</option><option value="recent">最近使用</option><option value="common">常用</option>{groupList.map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select>
      <span>{filtered.length.toLocaleString()} 個</span>
    </div>
  </div>;
}
