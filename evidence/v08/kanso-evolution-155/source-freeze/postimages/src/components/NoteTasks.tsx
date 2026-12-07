import {useEffect,useState,type RefObject} from "react";
import {createPortal} from "react-dom";
import {CalendarDays,Check,Circle,X} from "lucide-react";
import {uuidv4} from "lib0/random";
import {api,type Note} from "../lib/api";
import {localNoteSnapshot,useCollabSession} from "../lib/collab";
import {noteTodoItems} from "../../shared/note-todos.mjs";
import {noteTaskOpenEvent} from "../lib/noteTaskLinks";
import {readTasks,taskRequest} from "../lib/taskSync";
import {TaskScheduleFields,localValue,toInstant,useTasks,type PersonalTask,type TaskDraft,type TaskSource} from "./PersonalTasks";
import {StructuredDialog} from "./StructuredDialog";
import "./NoteTasks.css";

type Candidate={key:string;title:string;source:TaskSource;task:PersonalTask|null};
const taskDraft=(task:PersonalTask):TaskDraft=>({id:task.id,title:task.title,noteId:task.noteId,source:task.source,dueAt:localValue(task.dueAt),reminderAt:localValue(task.reminderAt),repeat:task.repeat});
export default function NoteTasks({note,host,beforeCapture}:{note:Note;host:RefObject<HTMLElement>;beforeCapture?:()=>Promise<void>}){
  const session=useCollabSession(note.id,note.yjs_state);
  const {tasks,applyTask,refresh}=useTasks();
  const [heading,setHeading]=useState<HTMLElement|null>(null),[count,setCount]=useState(0);
  const [open,setOpen]=useState(false),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
  const [items,setItems]=useState<Candidate[]>([]),[selected,setSelected]=useState(""),[draft,setDraft]=useState<TaskDraft|null>(null);
  const [linked,setLinked]=useState<PersonalTask|null>(null);
  // The surface ref is attached after child layout effects on a fresh note.
  useEffect(()=>{setHeading(host.current?.closest(".note-primary")?.closest(".content-workspace")?.querySelector(".content-toolbar .toolbar-actions")||host.current?.querySelector(".document-heading .document-properties")||host.current?.querySelector(".document-heading")||null);},[note.id,host]);
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>|undefined,disposed=false;
    const read=()=>{if(!disposed)setCount(noteTodoItems(note.kind,session.doc).filter(item=>!item.checked).length);};
    const update=()=>{clearTimeout(timer);timer=setTimeout(read,100);};
    session.doc.on("update",update);void session.ready.then(read);
    return()=>{disposed=true;clearTimeout(timer);session.doc.off("update",update);};
  },[note.id,session]);
  useEffect(()=>{
    const surface=host.current;
    const openTask=(event:Event)=>{
      const task=readTasks().tasks.find(task=>task.id===(event as CustomEvent).detail?.taskId&&task.source?.kind==="note"&&!task.source.detached&&task.source.noteId===note.id);
      if(!task)return;
      event.stopPropagation();setLinked(task);setDraft(taskDraft(task));setOpen(true);setLoading(false);setError("");setNotice("");
    };
    surface?.addEventListener(noteTaskOpenEvent,openTask);
    return()=>surface?.removeEventListener(noteTaskOpenEvent,openTask);
  },[note.id,host]);
  function choose(item:Candidate){
    setSelected(item.key);const task=item.task;
    setDraft({id:task?.id||uuidv4(),title:task?.title||item.title,noteId:note.id,source:item.source,dueAt:localValue(task?.dueAt||""),reminderAt:localValue(task?.reminderAt||""),repeat:task?.repeat||""});
  }
  function chooseAll(){
    setSelected("");
    setDraft({id:uuidv4(),title:"",noteId:note.id,source:null,dueAt:"",reminderAt:"",repeat:""});
  }
  async function prepare(){
    setLinked(null);setOpen(true);setLoading(true);setError("");setNotice("");
    try{
      await beforeCapture?.();
      const value=await api<{items:Candidate[]}>("/notes/"+encodeURIComponent(note.id)+"/tasks/prepare",{method:"POST",body:JSON.stringify({yjs_state:await localNoteSnapshot(note.id)})});
      setItems(value.items);
      const pending=value.items.filter(item=>!item.task);
      const item=pending[0]||value.items.find(item=>item.key===selected)||value.items[0];
      if(pending.length>1)chooseAll();else if(item)choose(item);else {setSelected("");setDraft(null);}
    }catch(reason){setError((reason as Error).message);}
    finally{setLoading(false);}
  }
  async function save(){
    if(!draft)return;
    const chosen=selected?items.filter(item=>item.key===selected):items.filter(item=>!item.task);
    if(!linked&&!chosen.length)return;
    setSaving(true);setError("");let savedCount=0;
    try{
      if(linked){
        await beforeCapture?.();
        const patch:Record<string,string>={};
        if(draft.title!==linked.title)patch.title=draft.title;
        if(draft.dueAt!==localValue(linked.dueAt))patch.dueAt=toInstant(draft.dueAt);
        if(draft.reminderAt!==localValue(linked.reminderAt))patch.reminderAt=toInstant(draft.reminderAt);
        if(draft.repeat!==linked.repeat)patch.repeat=draft.repeat;
        const saved=await taskRequest<PersonalTask>("/tasks/"+linked.id,{method:"PATCH",body:JSON.stringify(patch)});
        applyTask(saved);savedCount++;setOpen(false);setNotice("已儲存任務");return;
      }
      for(const item of chosen){
        let saved:PersonalTask;
        if(item.task){
          const patch:Record<string,string>={};
          if(draft.dueAt!==localValue(item.task.dueAt))patch.dueAt=toInstant(draft.dueAt);
          if(draft.reminderAt!==localValue(item.task.reminderAt))patch.reminderAt=toInstant(draft.reminderAt);
          if(draft.repeat!==item.task.repeat)patch.repeat=draft.repeat;
          saved=await api<PersonalTask>("/tasks/"+item.task.id,{method:"PATCH",body:JSON.stringify(patch)});
        }else{
          saved=await api<PersonalTask>("/tasks",{method:"POST",body:JSON.stringify({id:selected?draft.id:uuidv4(),noteId:note.id,source:item.source,dueAt:toInstant(draft.dueAt),reminderAt:toInstant(draft.reminderAt),repeat:draft.repeat,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone})});
        }
        savedCount++;
        setItems(current=>current.map(value=>value.key===item.key?{...value,task:saved}:value));
      }
      setOpen(false);setNotice(chosen[0].task?"已儲存排程":chosen.length>1?"已加入 "+chosen.length+" 項任務":"已加入任務");
    }catch(reason){setError((reason as Error).message);}
    finally{setSaving(false);if(savedCount)refresh();}
  }
  async function toggleCompleted(){
    if(!linked||!draft)return;
    const current=tasks.find(task=>task.id===linked.id)||linked;
    setSaving(true);setError("");
    try{
      await beforeCapture?.();
      const saved=await taskRequest<PersonalTask>("/tasks/"+current.id+"/complete",{method:"POST",body:JSON.stringify({completed:!current.completedAt,dueAt:current.dueAt})});
      applyTask(saved);
      setDraft(value=>value?{...value,...Object.fromEntries((["title","dueAt","reminderAt","repeat"] as const).filter(key=>value[key]===taskDraft(linked)[key]).map(key=>[key,taskDraft(saved)[key]]))}:value);
      setLinked(saved);refresh();
    }catch(reason){setError((reason as Error).message);}
    finally{setSaving(false);}
  }
  const pending=items.filter(item=>!item.task);
  const currentLinked=linked&&(tasks.find(task=>task.id===linked.id)||linked);
  const label=linked?"編輯任務":"安排待辦";
  if(!heading)return null;
  return <>
    {count>0&&createPortal(<div className="note-task-entry"><button type="button" aria-label={"安排待辦，"+count+" 項未完成"} title="安排待辦" onClick={()=>void prepare()}><CalendarDays size={16}/><span className="note-task-label">安排待辦</span>{count>1&&<span className="note-task-count">{count}</span>}</button>{notice&&<span role="status">{notice}</span>}</div>,heading)}
    {open&&<StructuredDialog label={label} className="task-editor note-task-dialog" onClose={()=>{if(!saving)setOpen(false);}}>
      <form onSubmit={event=>{event.preventDefault();void save();}}><header><h2>{label}</h2><button type="button" className="icon-button" aria-label="關閉" disabled={saving} onClick={()=>setOpen(false)}><X size={18}/></button></header>
        {loading?<p role="status">載入待辦…</p>:draft?<fieldset disabled={saving}>
          {currentLinked?<div className="note-linked-task-title"><button type="button" className="task-complete" role="checkbox" aria-checked={!!currentLinked.completedAt} aria-label={(currentLinked.completedAt?"重新開啟：":"完成：")+currentLinked.title} onClick={()=>void toggleCompleted()}>{currentLinked.completedAt?<Check size={18}/>:<Circle size={19}/>}</button><input className="task-edit-title" aria-label="任務名稱" value={draft.title} onChange={event=>setDraft({...draft,title:event.target.value})} required/></div>
            :<label className="note-task-choice">待辦<select aria-label="選擇待辦" value={selected} onChange={event=>{if(!event.target.value){chooseAll();return;}const item=items.find(item=>item.key===event.target.value);if(item)choose(item);}}>{(pending.length>1||!selected&&pending.length>0)&&<option value="">全部未加入（{pending.length} 項）</option>}{items.map(item=><option key={item.key} value={item.key}>{item.title}{item.task?"（已安排）":""}</option>)}</select></label>}
          <TaskScheduleFields draft={draft} hideSource onChange={patch=>setDraft({...draft,...patch})}/>
        </fieldset>:!error&&<p>沒有未完成待辦</p>}
        {error&&<p className="inline-error" role="alert">{error}{!draft&&<button type="button" onClick={()=>void prepare()}>重試</button>}</p>}
        <footer><button type="button" disabled={saving} onClick={()=>setOpen(false)}>取消</button>{draft&&!loading&&<button className="primary-button" disabled={saving||!!linked&&!draft.title.trim()}>{saving?"儲存中…":linked?"儲存":!selected?"加入 "+pending.length+" 項任務":items.find(item=>item.key===selected)?.task?"儲存":"加入任務"}</button>}</footer>
      </form>
    </StructuredDialog>}
  </>;
}
