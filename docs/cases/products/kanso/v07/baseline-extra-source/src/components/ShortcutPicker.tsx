import { useMemo, useState } from "react";
import { Folder, Search, X, Plus } from "lucide-react";
import type { Notebook, PageLink } from "../lib/types";
import { kindIcons } from "../lib/workspaceNotes";
import NoteIcon from "./NoteIcon";
import { StructuredDialog } from "./StructuredDialog";
import type { TreeShortcut } from "./WorkspaceNavigation";
import "./shortcut-picker.css";

export type ShortcutTarget=PageLink&{notebookId?:string; parentName?:string};

export default function ShortcutPicker({targets,initial,rename,shortcuts,onClose,onSave}:{targets:ShortcutTarget[];initial?:ShortcutTarget;rename?:TreeShortcut;shortcuts:TreeShortcut[];onClose:()=>void;onSave:(entry:TreeShortcut)=>Promise<unknown>}) {
  const [query,setQuery]=useState(""),[target,setTarget]=useState<ShortcutTarget|undefined>(initial);
  const [title,setTitle]=useState(rename?.title||initial?.title||""),[saving,setSaving]=useState(false),[error,setError]=useState("");
  const result=useMemo(()=>{
    const needle=query.trim().toLocaleLowerCase();
    const matches=targets.filter(page=>!needle||page.title.toLocaleLowerCase().includes(needle));
    if(needle)matches.sort((a,b)=>Number(!a.title.toLocaleLowerCase().startsWith(needle))-Number(!b.title.toLocaleLowerCase().startsWith(needle)));
    return matches.slice(0,80);
  },[targets,query]);
  const select=(page:ShortcutTarget)=>{setTarget(page);setTitle(page.title);};
  const targetIcon=(page:ShortcutTarget)=>{const Icon=page.notebookId?Folder:kindIcons[page.kind];return <NoteIcon icon={page.icon} fallback={<Icon size={18}/>}/>;};
  async function save(){
    if(saving||!title.trim()||(!rename&&!target))return;
    setSaving(true);setError("");
    try{
      await onSave(rename?{...rename,title:title.trim()}:{id:target!.id,viewId:"",title:title.trim(),sourceTitle:target!.title,...(target!.notebookId?{notebookId:target!.notebookId}:{})});
      onClose();
    }catch(reason){setError((reason as Error).message);}
    finally{setSaving(false);}
  }
  return <StructuredDialog label={rename?"重新命名捷徑":"新增捷徑"} onClose={onClose} className="shortcut-picker">
    <header><h2>{rename?"重新命名捷徑":"新增捷徑"}</h2><button className="icon-button" type="button" aria-label="關閉" onClick={onClose}><X size={18}/></button></header>
    {!rename&&<>
      <label className="search-field"><Search size={17}/><input data-initial-focus="" aria-label="搜尋捷徑目標" placeholder="搜尋筆記或筆記本" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      <div className="shortcut-picker-results" role="listbox" aria-label="捷徑目標">
        {result.map(page=><button key={page.id} role="option" aria-selected={target?.id===page.id} onClick={()=>select(page)} type="button">{targetIcon(page)}<span><strong>{page.title||"未命名"}</strong>{page.parentName&&<small>{page.parentName}</small>}</span>{shortcuts.some(item=>item.id===page.id&&!item.viewId)&&<small>已加入</small>}</button>)}
        {!result.length&&<p>沒有符合的筆記</p>}
      </div>
    </>}
    {(rename||target)&&<label className="shortcut-title-field">捷徑名稱<input aria-label="捷徑名稱" data-initial-focus={rename?"select":undefined} value={title} maxLength={200} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.nativeEvent.isComposing)void save();}}/></label>}
    {error&&<p role="alert">{error}</p>}
    <footer><button onClick={onClose}>取消</button><button className="primary-button" disabled={saving||!title.trim()||(!rename&&!target)} onClick={()=>void save()}>{rename?"儲存":"新增"}</button></footer>
  </StructuredDialog>;
}
