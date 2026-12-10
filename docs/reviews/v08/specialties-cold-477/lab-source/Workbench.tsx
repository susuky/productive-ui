import React,{useEffect,useMemo,useRef,useState} from 'react';
import {states} from './fixtures';
const readState=()=>{const id=new URLSearchParams(location.search).get('__state');return states.some(s=>s.id===id)?id!:'ordinary';};
const failures=new Set(['boot-error','request-error','page-error']);
export default function Workbench(){
 const [state,setState]=useState(readState),[hidden,setHidden]=useState(false),[copied,setCopied]=useState(false),[failureOnly,setFailureOnly]=useState(false),[previous,setPrevious]=useState<string|null>(null);
 const frame=useRef<HTMLIFrameElement>(null),scroll=useRef(0),positions=useRef(new Map<string,number>()),selected=useRef(state);selected.current=state;
 const visible=states.filter(s=>!failureOnly||failures.has(s.id)||s.id===state),visibleRef=useRef(visible);visibleRef.current=visible;
 const groups=[...new Set(visible.map(s=>s.group))];
 const url=useMemo(()=>{const u=new URL('/dev/note-collection/frame',location.href);u.hostname='lab-workbench.localhost';u.searchParams.set('__fixture',state);u.searchParams.set('__scroll',String(positions.current.get(state)??scroll.current));u.searchParams.set('view','list');u.searchParams.set('scope','all');return u.href;},[state]);
 const choose=(id:string,write=true)=>{
  if(!states.some(s=>s.id===id)||id===selected.current)return;
  positions.current.set(selected.current,scroll.current);
  scroll.current=positions.current.get(id)??scroll.current;
  frame.current?.contentWindow?.postMessage({kind:'lab-dispose'},'*');
  if(write){const u=new URL(location.href);u.searchParams.set('__state',id);history.pushState({__state:id},'',u);}
  setPrevious(selected.current);setState(id);
 };
 useEffect(()=>{
  const u=new URL(location.href);if(u.searchParams.get('__state')!==state){u.searchParams.set('__state',state);history.replaceState(history.state,'',u);}
  document.querySelector<HTMLElement>('.lab-switcher button[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
 },[state]);
 useEffect(()=>{
  const key=(key:string)=>{
   if(key.toLowerCase()==='h'){setHidden(h=>!h);return;}
   const step=['ArrowRight','ArrowDown'].includes(key)?1:['ArrowLeft','ArrowUp'].includes(key)?-1:0, choices=visibleRef.current;
   if(step)choose(choices[(choices.findIndex(s=>s.id===selected.current)+step+choices.length)%choices.length].id);
  };
  const keyboard=(e:KeyboardEvent)=>{
   const target=e.target as HTMLElement;
   if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||target.closest('input,textarea,select,[contenteditable=true]'))return;
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','h','H'].includes(e.key)){e.preventDefault();key(e.key);}
  };
  const message=(e:MessageEvent)=>{
   if(e.source!==frame.current?.contentWindow)return;
   if(e.data?.kind==='lab-scroll'&&e.data.id===selected.current){scroll.current=e.data.top;positions.current.set(selected.current,e.data.top);}
   if(e.data?.kind==='lab-key')key(e.data.key);
  };
  const pop=()=>choose(readState(),false);
  window.addEventListener('keydown',keyboard);window.addEventListener('message',message);window.addEventListener('popstate',pop);
  return()=>{window.removeEventListener('keydown',keyboard);window.removeEventListener('message',message);window.removeEventListener('popstate',pop);};
 },[]);
 const copy=async()=>{await navigator.clipboard.writeText(location.href);setCopied(true);setTimeout(()=>setCopied(false),1400);};
 return <main className={'lab-workbench'+(hidden?' lab-controls-hidden':'')}>
  <header className="lab-bench-head"><h1>筆記集合</h1><button type="button" onClick={()=>setFailureOnly(v=>!v)} aria-pressed={failureOnly} title="只列出三種失敗狀態與目前狀態">失敗 3</button><button type="button" disabled={!previous} onClick={()=>previous&&choose(previous)} aria-label={previous?'返回上個狀態：'+states.find(s=>s.id===previous)?.label:'返回上個狀態'} title={previous?states.find(s=>s.id===previous)?.label:'先選擇另一個狀態'}>返回</button><a href="/dev/note-collection/report">報告</a><button type="button" onClick={copy}>{copied?'已複製':'連結'}</button><button type="button" onClick={()=>setHidden(h=>!h)} aria-label={hidden?'顯示控制項（H）':'隱藏控制項（H）'} aria-pressed={hidden} title="H 顯示或隱藏控制項">H</button></header>
  <div className="lab-state-layout">
   <nav className="lab-switcher" aria-label="集合狀態">
    {groups.map((group,i)=><div role="group" aria-labelledby={'lab-group-'+i} className="lab-state-group" key={group}>
     <h2 id={'lab-group-'+i}><span aria-hidden="true">↳</span>{group}</h2>
     {visible.filter(s=>s.group===group).map(s=><button type="button" key={s.id} data-state={s.id} aria-pressed={s.id===state} onClick={()=>choose(s.id)}>{s.label}</button>)}
    </div>)}
   </nav>
   <div className="lab-select"><select aria-label="集合狀態" value={state} onChange={e=>choose(e.target.value)}>
    {groups.map(group=><optgroup label={group} key={group}>{visible.filter(s=>s.group===group).map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</optgroup>)}
   </select><span aria-hidden="true">↑ ↓</span></div>
   <section className="lab-state-stage" aria-label={states.find(s=>s.id===state)?.label}><iframe ref={frame} key={state} src={url} title={'筆記集合：'+states.find(s=>s.id===state)?.label}/></section>
  </div>
 </main>;
}
