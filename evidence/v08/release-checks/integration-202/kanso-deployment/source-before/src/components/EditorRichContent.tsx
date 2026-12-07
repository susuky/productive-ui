import { getFormatLocale } from "../lib/i18n";
import { t as uiText, useLocale } from "../lib/i18n";
import { useContext, useEffect, useLayoutEffect, useMemo, useState, useRef, lazy, Suspense } from "react";
import { createReactBlockSpec, createReactInlineContentSpec } from "@blocknote/react";
import { defaultBlockSpecs } from "@blocknote/core";
import { TextSelection } from "@tiptap/pm/state";
import { yXmlFragmentToBlocks } from "@blocknote/core/yjs";
import { Link2, FileText, ChevronRight, ChevronDown, Settings2, Check, WrapText, Copy, MoreHorizontal } from "lucide-react";
import { uuidv4 } from "lib0/random";
import { api, type Note } from "../lib/api";
import { EditorContentContext as Context } from "./EditorContentContext";
import { getCollab, retainCollab } from "../lib/collab";
import { blockText, documentBlocks } from "../lib/documentOutline";
import { mediaEmbed } from "../lib/mediaEmbed";
import { currentMember } from "../lib/workspaceMembers";
import { copyText } from "../lib/copyText";
import { resolveBlockTarget } from "../lib/blockIdentity";
import { codeLanguages, grammarForCodeLanguage, resolveCodeLanguage } from "../lib/codeLanguages";
import { extraBlockDefinitions, extraInlineDefinitions, codeBlockExtraProps } from "../../shared/editor-schema.mjs";
import "./EditorRichContent.css";

function InlineMath({ inlineContent, updateInlineContent, editor, getPos }: any) {
  useLocale();
  const formula = inlineContent.props.formula;
  const [html, setHtml] = useState(""), [edit, setEdit] = useState(!formula);
  const [value, setValue] = useState(formula);
  const wrapper = useRef<HTMLSpanElement>(null), input = useRef<HTMLInputElement>(null), popup = useRef<HTMLSpanElement>(null);
  const entry = useRef<"start" | "end" | "all">("all");
  const editing = useRef(!formula);
  useEffect(() => {
    let active = true;
    import("katex").then(({ default: katex }) => {
      if (active) setHtml(katex.renderToString(formula || "x", { throwOnError: false, displayMode: false, trust: false }));
    });
    return () => { active = false; };
  }, [formula]);
  function open(at: "start" | "end" | "all") {
    if (!editor.isEditable || editing.current) return;
    entry.current = at;
    editing.current = true;
    setValue(formula);
    setEdit(true);
  }
  useLayoutEffect(() => {
    const element = wrapper.current;
    if (!element) return;
    const handle = (event: Event) => open((event as CustomEvent).detail === "start" ? "start" : "end");
    element.addEventListener("kanso:edit-math", handle);
    return () => element.removeEventListener("kanso:edit-math", handle);
  }, [formula, editor]);
  useLayoutEffect(() => {
    if (!edit || !input.current) return;
    const field = input.current;
    if (popup.current) {
      const bounds = popup.current.getBoundingClientRect();
      const min = 8, max = document.documentElement.clientWidth - 8;
      popup.current.style.insetInlineStart = Math.max(min - bounds.left, Math.min(0, max - bounds.right)) + "px";
    }
    field.focus({ preventScroll: true });
    if (entry.current === "all") field.select();
    else { const at = entry.current === "start" ? 0 : field.value.length; field.setSelectionRange(at, at); }
  }, [edit]);
  function finish(commit: boolean, side?: "start" | "end") {
    if (!editing.current) return;
    editing.current = false;
    const pos = getPos?.();
    const next = value.replace(/^\/frac(?=\{)/, "\\frac").replace(/\\fracr(?=\{)/g, "\\frac");
    if (commit && next !== formula) updateInlineContent({ type: "inlineMath", props: { formula: next } });
    setEdit(false);
    if (side && typeof pos === "number") {
      const view = editor.prosemirrorView;
      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos + (side === "end" ? 1 : 0))));
      view.focus();
    }
  }
  return <span ref={wrapper} className="kanso-inline-math" contentEditable={false}
    onBlur={e => { if (editing.current && !e.currentTarget.contains(e.relatedTarget as Node | null)) finish(true); }}>
    <button type="button" aria-label={uiText("編輯公式 ") + formula} aria-expanded={edit}
      onMouseDown={e => e.preventDefault()} onClick={() => open("all")} dangerouslySetInnerHTML={{ __html: html }} />
    {edit && <span ref={popup} className="kanso-inline-math-popup" data-native-contextmenu>
      <input ref={input} aria-label={uiText("行內 LaTeX 公式")} value={value} onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          e.stopPropagation();
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); finish(e.key === "Enter", entry.current === "start" && e.key === "Escape" ? "start" : "end"); return; }
          const field = e.currentTarget;
          if (!e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && field.selectionStart === field.selectionEnd &&
              ((e.key === "ArrowLeft" && field.selectionStart === 0) || (e.key === "ArrowRight" && field.selectionEnd === field.value.length))) {
            e.preventDefault(); finish(true, e.key === "ArrowLeft" ? "start" : "end");
          }
        }} />
      <button type="button" className="kanso-inline-math-done" onMouseDown={e=>e.preventDefault()} onClick={()=>finish(true, "end")}>{uiText("完成 ↵")}</button>
    </span>}
  </span>;
}
function NoteMention({ inlineContent, editor }: any) {
  useLocale();
  const { notes, open } = useContext(Context);
  const { noteId, blockId: referenceBlockId, label } = inlineContent.props;
  const [source, setSource] = useState({noteId,blockId:referenceBlockId});
  const sourceId=source.noteId,blockId=source.blockId;
  const known = notes.find(note => note.id === sourceId);
  const [value, setValue] = useState(label);
  useEffect(() => {
    let active = true;
    const resolve = () => {
      if(!referenceBlockId){setSource({noteId,blockId:referenceBlockId});return;}
      void resolveBlockTarget(noteId,referenceBlockId).then(target=>{
        if(active)setSource(target);
      }).catch(()=>{});
    };
    resolve();
    window.addEventListener("kanso:notes-changed",resolve);
    return()=>{active=false;window.removeEventListener("kanso:notes-changed",resolve);};
  },[noteId,referenceBlockId,known?.updated_at]);
  useEffect(() => {
    let active = true;
    const release = blockId ? retainCollab(sourceId) : () => {};
    const session = blockId ? getCollab(sourceId) : null;
    const read = () => api<Note>("/notes/" + encodeURIComponent(sourceId)).then(note => {
      if (!active) return;
      const source = blockId ? Array.from(documentBlocks(note.content?.blocks || [])).find(block => block.id === blockId) : null;
      setValue(source ? blockText(source).trim() : blockId ? label : note.title);
    }).catch(() => {});
    void read();
    const fragment=session?.doc.getXmlFragment("document");
    const update=()=>{
      if(!active||!fragment?.length)return;
      const blocks=yXmlFragmentToBlocks(editor,fragment);
      const block=Array.from(documentBlocks(blocks)).find(block=>block.id===blockId);
      if(block)setValue(blockText(block).trim());
      else void resolveBlockTarget(sourceId,blockId).then(target=>{if(active)setSource(target);}).catch(()=>{});
    };
    fragment?.observeDeep(update);void session?.ready.then(update);
    return () => { active = false; fragment?.unobserveDeep(update);release(); };
  }, [sourceId, blockId, known?.title, label, editor]);
  return <a className="kanso-note-mention" href={"/?note=" + encodeURIComponent(sourceId) + (blockId ? "&block=" + encodeURIComponent(blockId) : "")}
    contentEditable={false} onClick={event => { if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return; event.preventDefault(); open(sourceId, blockId); }}>
    {blockId ? <Link2 size={13}/> : <FileText size={13}/>}<span>{(!blockId && known?.title) || value || label || uiText("頁面")}</span>
  </a>;
}
function DateMention({ inlineContent, updateInlineContent }: any) {
  useLocale();
  const { date } = useContext(Context), props = inlineContent.props;
  const value = new Date(props.value);
  return <button type="button" className={"kanso-date-mention" + (props.reminder ? " has-reminder" : "")} contentEditable={false}
    onClick={() => date?.(props, next => updateInlineContent({ type: "dateMention", props: next }))}>
    {props.reminder ? "🔔 " : ""}{Number.isNaN(value.getTime()) ? uiText("日期") : value.toLocaleString(getFormatLocale(), { month:"numeric", day:"numeric", ...(props.value.includes("T") ? { hour:"2-digit", minute:"2-digit", hour12:false } : {}) })}
  </button>;
}
function UserMention({ inlineContent }: any) {
  useLocale();
  return <span className="kanso-user-mention" contentEditable={false}>@{inlineContent.props.name}</span>;
}
export const richInlineSpecs = Object.fromEntries(Object.entries(extraInlineDefinitions).map(([type, def]: any) => [
  type, createReactInlineContentSpec({ type, propSchema: def.props, content: def.content } as any, {
    render: ({ inlineContent, updateInlineContent, editor, getPos }: any) => {
      const Render = ({ inlineMath:InlineMath, noteMention:NoteMention, dateMention:DateMention, userMention:UserMention } as any)[type];
      return <Render inlineContent={inlineContent} updateInlineContent={updateInlineContent} editor={editor} getPos={getPos}/>;
    },
    toExternalHTML: ({ inlineContent }: any) => {
      const p = inlineContent.props;
      if (type === "noteMention") return <a href={"/?note=" + p.noteId + (p.blockId ? "&block=" + p.blockId : "")}>{p.label || p.noteId}</a>;
      return <span>{type === "inlineMath" ? "$$" + p.formula + "$$" : type === "dateMention" ? p.value : "@" + p.name}</span>;
    },
  } as any),
]));

function PageLink({ block }: any) {
  useLocale();
  const { notes, open } = useContext(Context);
  const [title, setTitle] = useState(block.props.label);
  const known = notes.find(n => n.id === block.props.noteId);
  useEffect(() => {
    if (!known && block.props.noteId) api<Note>("/notes/" + encodeURIComponent(block.props.noteId)).then(n => setTitle(n.title)).catch(() => {});
  }, [block.props.noteId, known?.title]);
  return <a contentEditable={false} className="kanso-page-block" href={"/?note=" + encodeURIComponent(block.props.noteId)}
    onClick={e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); open(block.props.noteId); }}>
    <FileText size={19}/><span>{known?.title || title || uiText("未命名頁面")}</span>
  </a>;
}
function TableOfContents({ editor }: any) {
  useLocale();
  const [headings, setHeadings] = useState<any[]>([]);
  useEffect(() => {
    const update = () => setHeadings(Array.from(documentBlocks(editor.document)).filter(b => b.type === "heading"));
    update(); return editor.onChange(update);
  }, [editor]);
  return <nav className="kanso-toc" aria-label={uiText("目錄")} contentEditable={false}>
    {headings.length ? headings.map(h => <button key={h.id} style={{ paddingInlineStart: Math.max(0, (h.props.level - 1) * 16) }} onClick={() => {
      editor.setTextCursorPosition(h.id, "start"); editor.domElement.querySelector('[data-id="' + CSS.escape(h.id) + '"]')?.scrollIntoView({ block: "center", behavior:"smooth" }); editor.focus();
    }}>{blockText(h) || uiText("未命名標題")}</button>) : <span>{uiText("加入標題後，目錄會顯示在這裡")}</span>}
  </nav>;
}
function Breadcrumb() {
  useLocale();
  const { note, notes, open } = useContext(Context);
  const [path, setPath] = useState<Note[]>([]);
  useEffect(() => {
    let active = true;
    void (async () => {
      const result: Note[] = [], seen = new Set<string>();
      let item = note;
      while (item && !seen.has(item.id)) {
        seen.add(item.id); result.unshift(item);
        const parent = (item as any).parentPageId;
        item = parent ? notes.find(n => n.id === parent) || await api<Note>("/notes/" + encodeURIComponent(parent)).catch(() => undefined) : undefined;
      }
      if (active) setPath(result);
    })();
    return () => { active = false; };
  }, [note?.id, (note as any)?.parentPageId, notes]);
  return <nav className="kanso-breadcrumb" contentEditable={false} aria-label={uiText("頁面路徑")}>{path.map((item, i) => <span key={item.id}>{i > 0 && <ChevronRight size={13}/>}<button onClick={() => open(item.id)}>{item.title}</button></span>)}</nav>;
}
const cloneBlocks = (blocks: any[]): any[] => blocks.map(b => ({ ...b, id: uuidv4(), children: cloneBlocks(b.children || []) }));
const PageButtonEditor=lazy(()=>import("./PageButtonEditor"));
function TemplateButton({ block, editor }: any) {
  useLocale();
  const {note}=useContext(Context);
  const actions=useMemo(()=>{try{return JSON.parse(block.props.actions||"[]");}catch{return [];}},[block.props.actions]);
  const [edit,setEdit]=useState(block.props.template==="[]"&&!actions.length);
  const [error,setError]=useState(""),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
  async function run(){
    if(busy)return;
    setBusy(true);setError("");setStatus("");
    try{
      if(actions.length){
        const result=await api<any>("/notes/"+encodeURIComponent(note!.id)+"/page-action",{method:"POST",body:JSON.stringify({actions,memberId:currentMember().id})});
        setStatus(uiText("已新增 ")+result.created.length+uiText(" 頁，更新 ")+result.updated.length+uiText(" 頁"));
        window.dispatchEvent(new Event("kanso:notes-changed"));
      }
      const values=JSON.parse(block.props.template);
      if(values.length||!actions.length)editor.insertBlocks(cloneBlocks(values.length?values:[{type:"paragraph",content:[]}]),block,"after");
    }catch(reason){setError((reason as Error).message||uiText("執行失敗，請重試"));}
    finally{setBusy(false);}
  }
  return <div className="kanso-template" contentEditable={false}>
    {edit ? <Suspense fallback={<span role="status">{uiText("載入按鈕設定…")}</span>}><PageButtonEditor schema={editor.schema} noteId={note?.id||""} label={block.props.label} template={block.props.template} actions={actions}
      onCancel={()=>setEdit(false)} onSave={(label,blocks,next)=>{editor.updateBlock(block,{props:{label,template:JSON.stringify(blocks),actions:JSON.stringify(next)}});setEdit(false);setStatus("");}}/></Suspense>
      : <><button type="button" disabled={busy||!note} onClick={()=>void run()}>{busy?uiText("執行中…"):block.props.label}</button>
      <button type="button" aria-label={uiText("編輯範本按鈕")} className="icon-button" onClick={()=>setEdit(true)}><Settings2 size={15}/></button></>}
    {status&&<span role="status" className="kanso-template-status">{status}</span>}
    {error&&<span role="alert">{error}</span>}
  </div>;
}
const PdfPreview=lazy(()=>import("./PdfPreview"));
function ExternalEmbed({ block, editor }: any) {
  useLocale();
  const {media}=useContext(Context);
  const [edit, setEdit] = useState(!block.props.url), [value, setValue] = useState(block.props.url), [error,setError] = useState("");
  useEffect(()=>{setValue(block.props.url);setEdit(!block.props.url);},[block.props.url]);
  const embed = mediaEmbed(block.props.url);
  return <div className="kanso-external-embed" contentEditable={false} data-provider={embed?.provider} data-media-kind={embed?.kind}>
    {edit ? <form onSubmit={e => { e.preventDefault(); if (!mediaEmbed(value)) { setError(uiText("請輸入有效的網頁、影音或 PDF 網址")); return; } editor.updateBlock(block, { props:{ url:value.trim() } }); setError(""); setEdit(false); }}>
      <input autoFocus type="text" aria-label={uiText("嵌入網址")} placeholder={uiText("貼上網址")} value={value} onChange={e => setValue(e.target.value)}/><button type="submit">{uiText("嵌入")}</button>{media&&<button type="button" onClick={()=>media(block)}>{uiText("上傳檔案")}</button>}{error && <span role="alert">{error}</span>}
    </form> : <>
      {embed?.kind==="pdf"?<Suspense fallback={<span role="status">{uiText("載入 PDF…")}</span>}><PdfPreview url={embed.url} title={block.props.caption}/></Suspense>:embed&&<iframe src={embed.url} title={block.props.caption || uiText("嵌入內容")} style={embed.height?{height:embed.height}:undefined} loading="lazy" allowFullScreen allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation allow-downloads"/>}
      <div className="kanso-embed-footer">
        {block.props.caption&&<div className="kanso-embed-caption">{block.props.caption}</div>}
        <button type="button" onClick={() => media?media(block):setEdit(true)}>{uiText("編輯")}</button>
      </div>
    </>}
  </div>;
}
const richRenderers: Record<string, any> = { pageLink:PageLink, tableOfContents:TableOfContents, breadcrumb:Breadcrumb, templateButton:TemplateButton, externalEmbed:ExternalEmbed };
export const richBlockSpecs = Object.fromEntries(Object.entries(extraBlockDefinitions).map(([type, def]:any) => [
  type, createReactBlockSpec({ type, propSchema:def.props, content:def.content } as any, {
    render:richRenderers[type],
    ...(type === "pageLink" ? {
      runsBefore: ["paragraph"],
      parse: (element: HTMLElement) => {
        if (!element.matches('div[data-content-type="pageLink"], a.kanso-page-block[data-note-id]')) return;
        const noteId = element.dataset.noteId;
        if (!noteId) return;
        return { noteId, label: element.dataset.label || element.textContent || noteId };
      },
      toExternalHTML: ({ block }: any) => <div data-content-type="pageLink" data-note-id={block.props.noteId} data-label={block.props.label}>
        <a href={new URL("/?note=" + encodeURIComponent(block.props.noteId), window.location.origin).href}>{block.props.label || block.props.noteId}</a>
      </div>,
    } : {}),
  } as any)(),
]));

export function EditableReference({ noteId }: any) {
  useLocale();
  return <SyncedDocument noteId={noteId}/>;
}
const SharedBlockEditor=lazy(()=>import("./BlockEditor"));
function SyncedDocument({noteId}:any) {
  useLocale();
  const context=useContext(Context);
  const [source,setSource]=useState<Note|null>(null),[error,setError]=useState("");
  useEffect(()=>{let active=true;api<Note>("/notes/"+encodeURIComponent(noteId)+"?yjs=1").then(note=>{if(active)setSource(note);}).catch(reason=>{if(active)setError(reason.message);});return()=>{active=false;};},[noteId]);
  return <div className="kanso-synced-editor" onKeyDown={event=>event.stopPropagation()} onMouseDown={event=>event.stopPropagation()}>
    {error?<span role="alert">{error}</span>:source?<Suspense fallback={<span>{uiText("載入同步區塊…")}</span>}><SharedBlockEditor note={source} notes={context.notes} theme={context.theme} previewOrigin={context.previewOrigin} onOpenNote={context.open} onAskAgent={context.askAgent}/></Suspense>:<span>{uiText("載入同步區塊…")}</span>}
  </div>;
}
function CodeLanguagePicker({language,onChange}: {language:string;onChange:(value:string)=>void}) {
  useLocale();
  const [open,setOpen]=useState(false),[query,setQuery]=useState(""),[active,setActive]=useState(0);
  const root=useRef<HTMLDivElement>(null),input=useRef<HTMLInputElement>(null),trigger=useRef<HTMLButtonElement>(null),list=useRef<HTMLDivElement>(null);
  const current=resolveCodeLanguage(language)||language;
  const label=codeLanguages.find(item=>item.id===current)?.name||language;
  const q=query.trim().toLowerCase();
  const options=codeLanguages.filter(item=>!q||[item.id,item.name,...item.aliases].some(value=>value.toLowerCase().includes(q)));
  useEffect(()=>{
    if(!open)return;
    input.current?.focus();
    const close=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};
    document.addEventListener("pointerdown",close,true);
    return()=>document.removeEventListener("pointerdown",close,true);
  },[open]);
  useEffect(()=>{if(open)list.current?.querySelector('[data-active="true"]')?.scrollIntoView({block:"nearest"});},[active,open]);
  const choose=(id:string)=>{onChange(id);setOpen(false);};
  return <div className="kanso-code-language" ref={root} data-kanso-layout-control>
    <button ref={trigger} type="button" aria-label={uiText("程式碼語言")} aria-haspopup="listbox" aria-expanded={open} className="kanso-code-language-trigger" onClick={()=>{setQuery("");setActive(0);setOpen(v=>!v);}}>{label}<ChevronDown size={13}/></button>
    {open&&<div className="kanso-code-language-popup" onMouseDown={e=>e.stopPropagation()}>
      <input ref={input} aria-label={uiText("搜尋程式語言")} placeholder={uiText("搜尋語言")} value={query} onChange={e=>{setQuery(e.target.value);setActive(0);}} onKeyDown={e=>{
        e.stopPropagation();if(e.nativeEvent.isComposing)return;
        if(e.key==="Escape"){e.preventDefault();setOpen(false);trigger.current?.focus();}
        else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();setActive(i=>Math.max(0,Math.min(options.length-1,i+(e.key==="ArrowDown"?1:-1))));}
        else if(e.key==="Enter"&&options[active]){e.preventDefault();choose(options[active].id);}
      }}/>
      <div ref={list} role="listbox" aria-label={uiText("程式語言")} className="kanso-code-language-list">{options.map((item,i)=><button type="button" key={item.id} role="option" aria-selected={current===item.id} data-active={active===i} onMouseMove={()=>setActive(i)} onClick={()=>choose(item.id)}><span>{item.name}</span>{current===item.id&&<Check size={14}/>}</button>)}{!options.length&&<span className="kanso-code-language-empty">{uiText("找不到語言")}</span>}</div>
    </div>}
  </div>;
}
const baseCode: any = defaultBlockSpecs.codeBlock;
function CodeBlockRender({block,editor,contentRef}:any) {
  useLocale();
  const {theme}=useContext(Context);
  const [shown,setShown]=useState(false),[html,setHtml]=useState(""),[error,setError]=useState("");
  const source=blockText(block.content),language=resolveCodeLanguage(block.props.language)||block.props.language;
  const previewable=["mermaid","html","latex"].includes(language);
  useEffect(()=>{
    if(!shown||!previewable||language==="html")return;
    let active=true;
    setError("");
    void (async()=>{
      try{
        let output="";
        if(language==="mermaid"){
          const {default:m}=await import("mermaid");
          m.initialize({startOnLoad:false,securityLevel:"strict",theme:theme==="dark"?"dark":"neutral"});
          output=(await m.render("mermaid-"+uuidv4(),source||"flowchart LR\n A --> B")).svg;
        }else{
          const {default:k}=await import("katex");
          output=k.renderToString(source,{throwOnError:false,displayMode:true,trust:false});
        }
        if(active)setHtml(output);
      }catch(reason){if(active)setError((reason as Error).message.split("\n")[0]);}
    })();
    return()=>{active=false;};
  },[source,language,shown,theme]);
  const wrap=!!block.props.wrap;
  const root=useRef<HTMLDivElement>(null), captionInput=useRef<HTMLInputElement>(null);
  const [captionOpen,setCaptionOpen]=useState(false), [caption,setCaption]=useState(block.props.caption||"");
  const [menu,setMenu]=useState(false), menuRoot=useRef<HTMLDivElement>(null);
  useEffect(()=>{setCaption(block.props.caption||"");},[block.props.caption]);
  const editCaption=()=>{setMenu(false);setCaptionOpen(true);requestAnimationFrame(()=>captionInput.current?.focus());};
  useEffect(()=>{
    const element=root.current;
    if(!element)return;
    element.addEventListener("kanso:code-caption",editCaption);
    return()=>element.removeEventListener("kanso:code-caption",editCaption);
  },[]);
  useEffect(()=>{
    if(!menu)return;
    const dismiss=(event:PointerEvent)=>{if(!menuRoot.current?.contains(event.target as Node))setMenu(false);};
    document.addEventListener("pointerdown",dismiss,true);
    return()=>document.removeEventListener("pointerdown",dismiss,true);
  },[menu]);
  const saveCaption=()=>{if(caption!==(block.props.caption||""))editor.updateBlock(block,{props:{caption}});setCaptionOpen(false);};
  return <div ref={root} className="kanso-code-block" data-wrap={wrap}>
    <div className="kanso-code-controls" contentEditable={false} onPointerDown={event=>{if(event.pointerType==="touch"&&!(event.target instanceof HTMLInputElement)){event.preventDefault();event.stopPropagation();}}} onMouseDown={event=>{event.stopPropagation();if(!(event.target instanceof HTMLInputElement))event.preventDefault();}}>
      <CodeLanguagePicker language={language} onChange={value=>{setShown(false);editor.updateBlock(block,{props:{language:value}});editor.focus();}}/>
      <button type="button" aria-label={uiText("自動換行")} aria-pressed={wrap} title={uiText("自動換行")} onClick={()=>editor.updateBlock(block,{props:{wrap:!wrap}})}><WrapText size={15}/></button>
      <button type="button" aria-label={uiText("複製程式碼")} title={uiText("複製程式碼")} onClick={()=>void copyText(source)}><Copy size={14}/></button>
      {previewable&&<button type="button" aria-pressed={shown} onClick={()=>setShown(value=>!value)}>{shown?uiText("原始碼"):uiText("預覽")}</button>}
      <div className="kanso-code-menu" ref={menuRoot} data-kanso-layout-control>
        <button type="button" aria-label={uiText("程式碼區塊操作")} aria-haspopup="menu" aria-expanded={menu} onClick={()=>setMenu(v=>!v)}><MoreHorizontal size={17}/></button>
        {menu&&<div className="kanso-code-menu-popup" role="menu" onKeyDown={e=>{if(e.key==="Escape"){e.stopPropagation();setMenu(false);}}}>
          <button type="button" role="menuitemcheckbox" aria-checked={wrap} onClick={()=>{editor.updateBlock(block,{props:{wrap:!wrap}});setMenu(false);}}>{wrap&&<Check size={14}/>}{uiText("自動換行")}</button>
          <button type="button" role="menuitem" onClick={editCaption}>{uiText("說明文字")}</button>
          <button type="button" role="menuitem" onClick={()=>{void copyText(source);setMenu(false);}}>{uiText("複製程式碼")}</button>
          <button type="button" role="menuitem" onClick={()=>{editor.insertBlocks([{type:"paragraph"}],block,"after");setMenu(false);}}>{uiText("在下方新增區塊")}</button>
        </div>}
      </div>
    </div>
    <pre hidden={shown&&previewable}><code ref={contentRef}/></pre>
    {shown&&previewable&&<div className="kanso-code-preview" contentEditable={false} role={language==="mermaid"?"region":undefined} aria-label={language==="mermaid"?uiText("流程圖"):undefined} tabIndex={language==="mermaid"?0:undefined}>
      {error?<p role="alert">{error}</p>:language==="html"?<iframe title={uiText("HTML 預覽")} sandbox="allow-scripts" srcDoc={source}/>:<div dangerouslySetInnerHTML={{__html:html}} ref={element=>{
        const svg=language==="mermaid"?element?.querySelector("svg"):null;
        if(svg?.viewBox.baseVal.width)svg.style.width=svg.viewBox.baseVal.width+"px";
      }}/>} 
    </div>}
    {(captionOpen||block.props.caption)&&<div className="kanso-code-caption" contentEditable={false} data-kanso-layout-control>
      {captionOpen?<input ref={captionInput} aria-label={uiText("程式碼說明文字")} placeholder={uiText("說明文字")} value={caption} onChange={e=>setCaption(e.target.value)} onBlur={saveCaption} onKeyDown={e=>{e.stopPropagation();if(e.nativeEvent.isComposing)return;if(e.key==="Enter"){e.preventDefault();saveCaption();editor.focus();}else if(e.key==="Escape"){e.preventDefault();setCaption(block.props.caption||"");setCaptionOpen(false);editor.focus();}}}/>:<button type="button" onClick={editCaption}>{block.props.caption}</button>}
    </div>}
  </div>;
}
export const richCodeBlockSpec: any = createReactBlockSpec({...baseCode.config,propSchema:{...baseCode.config.propSchema,...codeBlockExtraProps}},{
  meta:{...baseCode.implementation.meta,highlight:(block:any)=>grammarForCodeLanguage(block.props.language)},parse:baseCode.implementation.parse,parseContent:baseCode.implementation.parseContent,
  render:CodeBlockRender,
  toExternalHTML:({block}:any)=><pre><code data-language={block.props.language}>{blockText(block.content)}</code></pre>,
} as any,baseCode.extensions)();
