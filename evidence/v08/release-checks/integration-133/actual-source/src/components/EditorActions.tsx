import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { X, ZoomIn, ZoomOut, Upload, Image as ImageIcon } from "lucide-react";
import { uuidv4 } from "lib0/random";
import { api, type Note } from "../lib/api";
import { getCollab, retainCollab, localNoteSnapshot } from "../lib/collab";
import { blockText } from "../lib/documentOutline";
import { mediaEmbed, isProviderMedia } from "../lib/mediaEmbed";
import { uploadNoteAttachment } from "../lib/noteAttachment";
import { taskRequest } from "../lib/taskSync";
import { selectedEditorBlocks } from "../lib/editorParity";
import { StructuredDialog } from "./StructuredDialog";

const PdfPreview=lazy(()=>import("./PdfPreview"));
const notify = () => window.dispatchEvent(new CustomEvent("kanso:notes-changed"));
const clone = (blocks: any[]): any[] => blocks.map(block => ({ ...block, id:uuidv4(), children:clone(block.children || []) }));
type DestinationMode = "create" | "move" | "link" | "copy" | "embed" | "link-to";
const destinationLabels: Record<DestinationMode, string> = {
  create: "新增頁面到", move: "移動到", link: "連結頁面",
  copy: "複製到", embed: "同步嵌入到", "link-to": "連結到",
};
export function dateFromQuery(query: string) {
  const text = query.trim().replace(/^remind\s*/i,"");
  const day = new Date(); day.setHours(9,0,0,0);
  const lower = text.toLocaleLowerCase();
  if (!text || /^(today|今天|今日)$/.test(lower)) return day;
  if (/^(tomorrow|明天|明日)$/.test(lower)) { day.setDate(day.getDate()+1); return day; }
  if (/^(yesterday|昨天|昨日)$/.test(lower)) { day.setDate(day.getDate()-1); return day; }
  const weekdays = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
  const weekday = weekdays.findIndex(value => lower.includes(value));
  if (weekday >= 0) { day.setDate(day.getDate()+((weekday-day.getDay()+7)%7 || 7)); return day; }
  const value = new Date(text);
  return Number.isNaN(value.getTime()) ? null : value;
}
function localDateTime(value: string) {
  const date = new Date(value || Date.now()); if(Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset()*60000);
  return local.toISOString().slice(0,16);
}
export function useEditorActions(editor: any, note: Note, notes: Note[], session: any, onOpenNote: (id:string, block?:string)=>void) {
  const [error,setError] = useState("");
  const [destination,setDestination] = useState<{mode:DestinationMode;title:string;blocks:any[];inline:boolean}|null>(null);
  const [query,setQuery]=useState("");
  const [destinations,setDestinations]=useState<Note[]>([]);
  const [destinationsLoading,setDestinationsLoading]=useState(false);
  const [reused,setReused]=useState<{id:string;title:string;mode:DestinationMode}|null>(null);
  const [busy,setBusy]=useState(false);
  const [moved,setMoved]=useState<{targetId:string;targetTitle:string;blockIds:string[];movedIds:string[];placements:any[];replacementIds:string[];created:boolean}|null>(null);
  const [dateDraft,setDateDraft]=useState<{value:string;reminder:boolean;taskId:string;update?: (props:any)=>void}|null>(null);
  const [media,setMedia]=useState<any>(null);
  const mediaInput=useRef<HTMLInputElement>(null);
  const [mediaBusy,setMediaBusy]=useState(false);
  const [unsplashQuery,setUnsplashQuery]=useState("");
  const [full,setFull]=useState<any>(null);
  const [actualSize,setActualSize]=useState(false);
  function fullscreen(block:any) { setActualSize(false); setFull(block); }
  const [comments,setComments]=useState<any[]|null>(null),[commentText,setCommentText]=useState(""),[commentTarget,setCommentTarget]=useState({blockId:"",quote:""});
  useEffect(() => {
    if (!destination) return;
    let active=true;
    setDestinations([]); setDestinationsLoading(true);
    api<{notes:Note[]}>("/notes?q="+encodeURIComponent(query)+"&limit=50").then(value=>{
      if(active)setDestinations(value.notes.filter(n=>n.id!==note.id&&!n.trashed&&["document","database"].includes(n.kind))
        .sort((a,b)=>a.title.localeCompare(b.title,"zh-TW",{numeric:true}) || a.id.localeCompare(b.id)));
    }).catch(reason=>{if(active)setError(reason.message);}).finally(()=>{if(active)setDestinationsLoading(false);});
    return()=>{active=false;};
  },[destination,query,note.id]);
  useEffect(() => {
    if (!comments) return;
    const arr=session.doc.getArray("pageComments"), update=()=>setComments(arr.toJSON());
    arr.observe(update);return()=>arr.unobserve(update);
  },[comments!==null,session]);
  function fail(reason:any) { setError(reason?.message || "操作失敗，請再試一次"); }
  async function newPage(title: string, parentId = note.id, content: any[] = []) {
    const target = notes.find(n=>n.id===parentId) || (parentId!==note.id ? await api<Note>("/notes/"+encodeURIComponent(parentId)) : note);
    if (target.kind==="database") {
      const result=await api<{note:Note}>("/notes/"+encodeURIComponent(parentId)+"/database-rows",{method:"POST",body:JSON.stringify({title:title || "未命名頁面",properties:{}})});
      if(content.length) await api("/notes/"+result.note.id,{method:"PATCH",body:JSON.stringify({content:{blocks:content}})});
      notify(); return result.note;
    }
    const created=await api<Note>("/notes",{method:"POST",body:JSON.stringify({title:title || "未命名頁面",kind:"document",parentPageId:parentId,notebook_id:(target as any).notebook_id,content:{blocks:content}})});
    notify();return created;
  }
  function insertMention(target:Note,blockId="",label=target.title) {
    editor.focus();editor.insertInlineContent([{type:"noteMention",props:{noteId:target.id,blockId,label}}, " "] as any);
  }
  async function moveTo(targetId: string, blocks: any[], replacement: any[] = [], created = false) {
    const collect = (values:any[]):string[] => values.flatMap(block=>[block.id,...collect(block.children||[])]);
    const sourceState = await localNoteSnapshot(note.id);
    session.documentEdits.forget(collect(blocks));
    const result = await api<{source:Note;target:Note;blockIds:string[];movedIds:string[];placements:any[];replacementIds:string[]}>("/blocks/move", {
      method:"POST", body:JSON.stringify({sourceId:note.id,targetId,blockIds:blocks.map(block=>block.id),sourceState,replacement}),
    });
    if(result.source.yjs_state)session.applySnapshot(result.source.yjs_state);
    if(result.target.yjs_state)getCollab(targetId).applySnapshot(result.target.yjs_state);
    setMoved({targetId,targetTitle:result.target.title,blockIds:result.blockIds,movedIds:result.movedIds,placements:result.placements,replacementIds:result.replacementIds,created});
    notify();
    return result;
  }
  async function undoMove() {
    if(!moved||busy)return;
    setBusy(true);setError("");
    try{
      const sourceState=await localNoteSnapshot(moved.targetId);
      getCollab(moved.targetId).documentEdits.forget(moved.movedIds);
      const result=await api<{source:Note;target:Note}>("/blocks/move",{
        method:"POST",body:JSON.stringify({sourceId:moved.targetId,targetId:note.id,blockIds:moved.blockIds,sourceState,placements:moved.placements,removeTargetIds:moved.replacementIds}),
      });
      if(result.target.yjs_state)session.applySnapshot(result.target.yjs_state);
      if(result.source.yjs_state)getCollab(moved.targetId).applySnapshot(result.source.yjs_state);
      if(moved.created && !(result.source.content?.blocks||[]).length)
        await api("/notes/"+encodeURIComponent(moved.targetId),{method:"PATCH",body:JSON.stringify({trashed:true})});
      setMoved(null);notify();
    }catch(reason){fail(reason);}finally{setBusy(false);}
  }
  async function createPage(blocks = selectedEditorBlocks(editor), title?: string, parentId=note.id, inline=false, open=true) {
    if(busy)return;
    setError("");setBusy(true);
    try {
      const current=blocks.map((block:any)=>editor.getBlock(block.id)).filter(Boolean);
      const name=title ?? (blockText(current[0]?.content || []).trim().slice(0,100) || "未命名頁面");
      const created=await newPage(name,parentId);
      if (inline) insertMention(created);
      else if(current.length) await moveTo(created.id,current,[{id:uuidv4(),type:"pageLink",props:{noteId:created.id,label:created.title}}],true);
      else editor.insertBlocks([{type:"pageLink",props:{noteId:created.id,label:created.title}}] as any,editor.getTextCursorPosition().block,"after");
      if(open) onOpenNote(created.id);
      return created;
    } catch(reason){fail(reason);} finally{setBusy(false);}
  }
  function chooseDestination(mode:DestinationMode, title="", inline=false, blocks=selectedEditorBlocks(editor)) {
    setQuery("");setError("");setReused(null);setDestinations([]);setDestinationsLoading(true);setDestination({mode,title,inline,blocks});
  }
  async function choose(target:Note) {
    if(!destination||busy||destinationsLoading)return;
    if(destination.mode==="link"){insertMention(target);setDestination(null);return;}
    if(destination.mode==="create"){
      const created=await createPage(destination.blocks,destination.title,target.id,destination.inline,false);
      if(created)setDestination(null);
      return;
    }
    const mode=destination.mode;
    const blocks=destination.blocks.map(block=>editor.getBlock(block.id)).filter(Boolean);
    if(!blocks.length){setError("選取的區塊已移除");return;}
    const values=mode==="copy" ? clone(blocks) : mode==="embed"
      ? blocks.map(block=>({id:uuidv4(),type:"blockReference",props:{noteId:note.id,blockId:block.id,editable:false}}))
      : mode==="link-to" ? blocks.map(block=>({id:uuidv4(),type:"paragraph",content:[{type:"noteMention",props:{noteId:note.id,blockId:block.id,label:blockText(block).trim().slice(0,100)||note.title}}]}))
      : blocks.map(block=>structuredClone(block));
    setBusy(true);setError("");
    const release=retainCollab(target.id);
    try{
      if(mode==="move"){
        const destination=target.kind==="database"
          ? await newPage(blockText(blocks[0]).slice(0,100),target.id) : target;
        await moveTo(destination.id,blocks,[],target.kind==="database");
      }else if(target.kind==="database"){
        const page=await newPage(blockText(blocks[0]).slice(0,100),target.id,values);
        if(!page)throw new Error("無法建立資料庫頁面");
      }else{
        const [sourceState,targetState]=await Promise.all([localNoteSnapshot(note.id),localNoteSnapshot(target.id)]);
        const result=await api<{target:Note}>("/blocks/append",{
          method:"POST",body:JSON.stringify({sourceId:note.id,targetId:target.id,sourceState,targetState,blocks:values}),
        });
        if(result.target.yjs_state)getCollab(result.target.id).applySnapshot(result.target.yjs_state);
        setReused({id:result.target.id,title:result.target.title,mode});
      }
      setDestination(null);notify();
    }catch(reason){fail(reason);}finally{release();setBusy(false);}
  }
  async function toSynced(blocks=selectedEditorBlocks(editor)) {
    if(busy)return;
    setError("");setBusy(true);
    try{
      const current=blocks.map((block:any)=>editor.getBlock(block.id)).filter(Boolean);
      if(!current.length)return;
      const created=await newPage(blockText(current[0]).trim().slice(0,60) || "同步區塊",note.id);
      await moveTo(created.id,current,[{id:uuidv4(),type:"blockReference",props:{noteId:created.id,blockId:"",editable:true}}],true);
    }catch(reason){fail(reason);}finally{setBusy(false);}
  }
  async function pageToBlocks(blocks=selectedEditorBlocks(editor)) {
    setError("");
    try{
      for(const block of blocks){
        if(block.type!=="pageLink")continue;
        const source=await api<Note>("/notes/"+encodeURIComponent(block.props.noteId));
        editor.replaceBlocks([block],[{type:"paragraph",content:source.title},...clone(source.content?.blocks||[])] as any);
      }
    }catch(reason){fail(reason);}
  }
  function openDate(props:any={}, update?: (props:any)=>void) {
    setError("");setDateDraft({value:localDateTime(props.value || new Date().toISOString()),reminder:!!props.reminder,taskId:props.taskId || "",update});
  }
  async function insertDate(value:Date,reminder=false) {
    if(reminder){openDate({value:value.toISOString(),reminder:true});return;}
    editor.insertInlineContent([{type:"dateMention",props:{value:value.toISOString().slice(0,10),taskId:"",reminder:false}}," "] as any);
  }
  async function saveDate(){
    if(!dateDraft)return;setBusy(true);setError("");
    try{
      const value=new Date(dateDraft.value).toISOString();let taskId=dateDraft.taskId;
      if(dateDraft.reminder){
        const existing=!!taskId;taskId ||= uuidv4();
        const task=await taskRequest<any>(existing?"/tasks/"+taskId:"/tasks",{method:existing?"PATCH":"POST",body:JSON.stringify({id:taskId,noteId:note.id,title:note.title,dueAt:value,reminderAt:value,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone})});taskId=task.id;
      }else if(taskId)await taskRequest("/tasks/"+taskId,{method:"PATCH",body:JSON.stringify({reminderAt:""})});
      const props={value,taskId,reminder:dateDraft.reminder};
      if(dateDraft.update)dateDraft.update(props);else{editor.focus();editor.insertInlineContent([{type:"dateMention",props}," "] as any);}
      setDateDraft(null);
    }catch(reason){fail(reason);}finally{setBusy(false);}
  }
  function openComment(){
    const block=editor.getTextCursorPosition().block;
    setCommentTarget({blockId:block.id,quote:editor.getSelectedText()||blockText(block).slice(0,160)});
    setComments(session.doc.getArray("pageComments").toJSON());setCommentText("");
  }
  function addComment(){
    if(!commentText.trim())return;
    session.doc.getArray("pageComments").push([{id:uuidv4(),text:commentText.trim(),...commentTarget,author:localStorage.getItem("kanso-name")||"我",createdAt:new Date().toISOString(),resolved:false}]);
    setCommentText("");
  }
  async function saveMedia(value=media){
    const media=value;
    if(!media)return;setError("");
    try{
      if(media.url&&!mediaEmbed(media.url)&&!/^(blob:|data:image\/)/i.test(media.url))throw new Error("請輸入有效的圖片或檔案網址");
      let mediaUrl=media.url.trim().startsWith("<iframe")?mediaEmbed(media.url)?.url:media.url,mediaName=media.name,mediaCaption=media.caption;
      if(/^https?:\/\/(?:www\.)?unsplash\.com\/photos\//i.test(mediaUrl)){
        const photo=await api<{url:string;name?:string;caption?:string}>("/media/unsplash",{method:"POST",body:JSON.stringify({url:mediaUrl})});
        mediaUrl=photo.url;mediaName ||= photo.name;mediaCaption = [mediaCaption, photo.caption].filter(Boolean).join(" · ");
      }
      const embed=mediaEmbed(mediaUrl);
      const provider=["video","audio"].includes(media.type) && isProviderMedia(mediaUrl);
      if(media.type==="externalEmbed"&&!embed)throw new Error("請輸入有效的網頁、影音或 PDF 網址");
      editor.focus();
      const apply=(block:any)=>media.insert?media.insert({type:media.type,...block}):editor.updateBlock(media.id,block);
      if(provider||media.type==="externalEmbed") {
        apply({type:"externalEmbed",props:{url:mediaUrl,caption:mediaCaption||mediaName||""}});
      } else {
        const props:any={url:mediaUrl,caption:mediaCaption,name:mediaName};
        if(media.type==="image"||media.type==="video"){props.previewWidth=Number(media.previewWidth)||(media.type==="video"?640:0);props.textAlignment=media.textAlignment||"left";}
        apply({props});
      }
      setMedia(null);
    }catch(reason){fail(reason);}
  }
  const dialogs=<>
    {reused&&<div className="block-move-result" role="status">
      <span>{reused.mode==="copy"?"已複製至 ":reused.mode==="embed"?"已嵌入至 ":"已連結至 "}{reused.title}</span>
      <button type="button" onClick={()=>onOpenNote(reused.id)}>開啟</button>
      <button type="button" aria-label="關閉操作提示" onClick={()=>setReused(null)}>×</button>
    </div>}
    {moved&&<div className="block-move-result" role="status">
      <span>已移動至 {moved.targetTitle}</span>
      <button type="button" disabled={busy} onClick={()=>void undoMove()}>復原移動</button>
      <button type="button" onClick={()=>onOpenNote(moved.targetId,moved.blockIds[0])}>開啟</button>
      <button type="button" aria-label="關閉移動提示" onClick={()=>setMoved(null)}>×</button>
    </div>}
    {error&&!destination&&!dateDraft&&!media&&<div className="inline-error" role="alert">{error}</div>}
    {destination&&<StructuredDialog className="kanso-editor-dialog" label={destinationLabels[destination.mode]} onClose={()=>{if(!busy)setDestination(null);}}>
      <header><h2>{destinationLabels[destination.mode]}</h2><button disabled={busy} onClick={()=>setDestination(null)} aria-label="關閉">×</button></header>
      {destination.mode==="create"&&<label>頁面名稱<input value={destination.title} onChange={e=>setDestination({...destination,title:e.target.value})}/></label>}
      <input autoFocus aria-label="搜尋目的地" placeholder="搜尋頁面或資料庫" value={query} onChange={e=>{setDestinations([]);setDestinationsLoading(true);setQuery(e.target.value);}}/>
      <div className="destination-list">{destinations.map(target=><button key={target.id} disabled={busy} onClick={()=>void choose(target)}>{target.kind==="database"?"▦ ":""}{target.title}</button>)}</div>
      {destinationsLoading&&<p className="empty-message" role="status">載入頁面…</p>}
      {!destinationsLoading&&!destinations.length&&!error&&<p className="empty-message">沒有符合的頁面</p>}
      {error&&<p role="alert">{error}</p>}
    </StructuredDialog>}
    {dateDraft&&<StructuredDialog className="kanso-editor-dialog" label="日期與提醒" onClose={()=>setDateDraft(null)}>
      <header><h2>日期與提醒</h2><button onClick={()=>setDateDraft(null)} aria-label="關閉">×</button></header>
      <label>日期與時間<input autoFocus type="datetime-local" value={dateDraft.value} onChange={e=>setDateDraft({...dateDraft,value:e.target.value})}/></label>
      <label className="inline"><input type="checkbox" checked={dateDraft.reminder} onChange={e=>setDateDraft({...dateDraft,reminder:e.target.checked})}/>提醒我</label>
      {error&&<p role="alert">{error}</p>}<footer><button onClick={()=>setDateDraft(null)}>取消</button><button disabled={busy||!dateDraft.value} onClick={()=>void saveDate()}>儲存</button></footer>
    </StructuredDialog>}
    {media&&<StructuredDialog className={"kanso-editor-dialog kanso-media-dialog"+(media.type==="image"?" is-image":"")} label={media.type==="image"?(media.insert?"插入圖片":"編輯圖片"):"編輯媒體"} busy={mediaBusy} onClose={()=>setMedia(null)}>
      <header><h2>{media.type==="image"?(media.insert?"插入圖片":"編輯圖片"):"編輯媒體"}</h2><button disabled={mediaBusy} onClick={()=>setMedia(null)} aria-label="關閉">×</button></header>
      {media.type==="image"&&media.url&&<img className="media-preview" src={media.url} alt={media.caption||media.name||""}/>}
      <input ref={mediaInput} className="media-file-input" type="file" aria-label={media.type==="image"?"選擇圖片檔案":"選擇媒體檔案"} accept={media.accept || ({image:"image/*",video:"video/*",audio:"audio/*"} as Record<string,string>)[media.type]} onChange={async e=>{
        const file=e.target.files?.[0];if(!file)return;
        setMediaBusy(true);setError("");
        try {
          const uploaded=await uploadNoteAttachment(note.id,file);
          const next={...media,url:uploaded.url,name:file.name};
          if(media.insert&&media.type==="image")await saveMedia(next);else setMedia(next);
        }catch(reason){fail(reason);}finally{setMediaBusy(false);}
      }}/>
      <button type="button" className="media-upload" data-initial-focus disabled={mediaBusy} onClick={()=>mediaInput.current?.click()}>
        {media.type==="image"?<ImageIcon size={24}/>:<Upload size={24}/>}
        <span>{mediaBusy?"上傳中…":media.url?"替換檔案":media.type==="image"?"選擇圖片":"選擇檔案"}</span>
      </button>
      <details className="media-source" open={media.type!=="image"}>
        <summary>使用網址或搜尋</summary>
        <label>網址<input aria-label="媒體網址" placeholder={media.type==="video"?"影片網址、YouTube 或 Vimeo":media.type==="audio"?"音訊網址、Spotify 或 SoundCloud":media.type==="externalEmbed"?"貼上嵌入網址或 PDF 網址":"貼上圖片或檔案網址"} value={media.url} onChange={e=>setMedia({...media,url:e.target.value})}/></label>
        {media.type==="image"&&<div className="kanso-unsplash-search"><input aria-label="Unsplash 搜尋" placeholder="搜尋 Unsplash 照片" value={unsplashQuery} onChange={e=>setUnsplashQuery(e.target.value)}/><a href={"https://unsplash.com/s/photos/"+encodeURIComponent(unsplashQuery.trim()||"nature")} target="_blank" rel="noreferrer">搜尋 Unsplash ↗</a></div>}
      </details>
      <details className="media-adjustments" open={!media.insert}>
        <summary>檔名、圖說與版面</summary>
        <label>檔名<input value={media.name||""} onChange={e=>setMedia({...media,name:e.target.value})}/></label>
        <label>圖說<input value={media.caption||""} onChange={e=>setMedia({...media,caption:e.target.value})}/></label>
        {["image","video"].includes(media.type)&&<div className="media-layout-fields"><label>寬度<input type="number" min="0" max="4000" value={media.previewWidth||""} placeholder="自動" onChange={e=>setMedia({...media,previewWidth:e.target.value})}/></label>
        <label>對齊<select aria-label="對齊" value={media.textAlignment||"left"} onChange={e=>setMedia({...media,textAlignment:e.target.value})}><option value="left">靠左</option><option value="center">置中</option><option value="right">靠右</option></select></label></div>}
      </details>
      {error&&<p role="alert">{error}</p>}<footer><button disabled={mediaBusy} onClick={()=>setMedia(null)}>取消</button>{(!media.insert||media.url)&&<button className="primary" disabled={mediaBusy||!media.url.trim()} onClick={()=>void saveMedia()}>{media.insert?"插入":"儲存"}</button>}</footer>
    </StructuredDialog>}
    {full&&<StructuredDialog className={"kanso-editor-fullscreen"+(full.type==="image"?" kanso-image-lightbox":"")} label="全螢幕預覽" onClose={()=>setFull(null)}>
      {full.type==="image"?<div className="kanso-image-controls">
        <button type="button" aria-label={actualSize?"適合視窗":"原尺寸"} title={actualSize?"適合視窗":"原尺寸"} aria-pressed={actualSize} onClick={()=>setActualSize(value=>!value)}>{actualSize?<ZoomOut size={20}/>:<ZoomIn size={20}/>}</button>
        <button type="button" aria-label="關閉" title="關閉" onClick={()=>setFull(null)}><X size={20}/></button>
      </div>:<button type="button" aria-label="關閉" title="關閉" onClick={()=>setFull(null)}><X size={20}/></button>}
      {mediaEmbed(full.props.url||"")?.kind==="pdf"?<Suspense fallback={<span>載入 PDF…</span>}><PdfPreview url={full.props.url} title={full.props.caption||full.props.name}/></Suspense>:full.type==="image"?<div className={"kanso-image-viewport"+(actualSize?" is-actual":"")} tabIndex={actualSize?0:undefined} aria-label={actualSize?"原尺寸圖片，可捲動查看":undefined}><img src={full.props.url} alt={full.props.caption||full.props.name||""}/></div>:full.type==="video"&&!isProviderMedia(full.props.url)?<video src={full.props.url} controls autoPlay/>:full.type==="audio"&&!isProviderMedia(full.props.url)?<audio src={full.props.url} controls autoPlay/>:<iframe title="內容預覽" src={mediaEmbed(full.props.url||"")?.url || "/?note="+full.props.noteId} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"/>}
    </StructuredDialog>}
    {comments&&<section className="kanso-editor-comments" aria-label="頁面留言">
      <header><strong>留言</strong><button onClick={()=>setComments(null)} aria-label="關閉留言">×</button></header>
      {comments.filter(c=>!c.resolved).map(comment=><article key={comment.id}>{comment.quote&&<blockquote>{comment.quote}</blockquote>}<strong>{comment.author}</strong><p>{comment.text}</p><button onClick={()=>{const arr=session.doc.getArray("pageComments"),index=arr.toJSON().findIndex((c:any)=>c.id===comment.id);if(index>=0)session.doc.transact(()=>{arr.delete(index,1);arr.insert(index,[{...comment,resolved:true}]);});}}>標示已解決</button></article>)}
      <textarea autoFocus aria-label="新增留言" placeholder="留下留言…" value={commentText} onChange={e=>setCommentText(e.target.value)} onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();addComment();}}}/>
      <button disabled={!commentText.trim()} onClick={addComment}>送出留言</button>
    </section>}
  </>;
  return { createPage,insertMention,chooseDestination,toSynced,pageToBlocks,openDate,insertDate,openComment,editMedia:(block:any,accept?:string,insert?:(block:any)=>void)=>{setError("");setMedia({id:block.id,type:block.type,...block.props,accept,insert});},fullscreen,dialogs,busy,error };
}
