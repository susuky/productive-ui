import React from 'react';
import {createRoot} from 'react-dom/client';
import App from '../App';
import {fixture} from './fixtures';
export async function mountFrame(root:HTMLElement){
 const initial=new URL(location.href),id=initial.searchParams.get('__fixture')||'ordinary',data=fixture(id),pending=new Set<()=>void>(),requests:any[]=[];
 localStorage.clear();sessionStorage.clear();localStorage.setItem('kanso-theme','light');localStorage.setItem('kanso-nav-hidden','true');
 const historyWrite=(method:'pushState'|'replaceState')=>{
  const original=history[method].bind(history);
  history[method]=((state:any,unused:string,url?:string|URL|null)=>{
   const next=new URL(url?.toString()||location.href,location.href);next.pathname='/dev/note-collection/frame';next.searchParams.set('__fixture',id);
   return original(state,unused,next);
  }) as any;
 };
 historyWrite('pushState');historyWrite('replaceState');
 const address=new URL(location.href);address.searchParams.set('view','list');address.searchParams.set('scope',id==='trash'?'trash':id==='source-pages'?'notebook':'all');
 if(id==='source-pages')address.searchParams.set('id','lab-source');
 history.replaceState(history.state,'',address);
 let disposed=false;
 const nativeFetch=window.fetch.bind(window),json=(value:any,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
 const hold=(signal?:AbortSignal|null)=>new Promise<Response>((_resolve,reject)=>{const stop=()=>{pending.delete(stop);reject(new DOMException('Fixture closed','AbortError'));};pending.add(stop);signal?.addEventListener('abort',stop,{once:true});});
 const matches=(n:any,q:string)=>!q||[n.title,n.excerpt].some(s=>String(s).toLocaleLowerCase().includes(q.toLocaleLowerCase()));
 window.fetch=async(input:RequestInfo|URL,options:RequestInit={})=>{
  if(disposed)throw new DOMException('Fixture closed','AbortError');
  const url=new URL(input instanceof Request?input.url:String(input),location.href),method=(options.method||(input instanceof Request?input.method:'GET')).toUpperCase();
  if(!url.pathname.startsWith('/api/'))return nativeFetch(input,options);
  const signal=options.signal||(input instanceof Request?input.signal:undefined);requests.push({path:url.pathname,query:url.search,method});
  if(url.pathname==='/api/bootstrap'){
   if(id==='boot-loading')return hold(signal);
   if(id==='boot-error')return json({error:'工作區資料暫時無法讀取。'},503);
   if(id==='access')return json({error:'請輸入工作區存取碼',requiresAuth:true},401);
   return json(data.bootstrap);
  }
  if(url.pathname==='/api/notes'&&method==='GET'){
   const q=url.searchParams.get('q')||'',offset=Number(url.searchParams.get('offset')||0),limit=Number(url.searchParams.get('limit')||500);
   if(q&&id==='search-loading')return hold(signal);
   if(q&&id==='request-error')return json({error:'讀取筆記時連線中斷。請保留目前的搜尋文字，重試這次讀取。'},503);
   if(offset&&id==='page-loading')return hold(signal);
   if(offset&&id==='page-error')return json({error:'下一頁尚未讀取完成，已載入的筆記仍可操作。'},503);
   let rows=data.notes;
   if(q&&id==='no-results')rows=[];
   else if(q&&id==='search'){const n=data.details.find(n=>n.id==='lab-search-result');rows=[{...n,match_excerpt:n.excerpt,match_block:'block-search-result'}];}
   else rows=rows.filter(n=>matches(n,q));
   const scope=url.searchParams.get('scope');if(scope==='trash')rows=rows.filter(n=>n.trashed);else rows=rows.filter(n=>!n.trashed);
   if(scope==='favorites')rows=rows.filter(n=>n.favorite);
   if(url.searchParams.has('notebook_id'))rows=rows.filter(n=>n.notebook_id===url.searchParams.get('notebook_id'));
   return json({notes:rows.slice(offset,offset+limit),total:rows.length});
  }
  if(url.pathname.startsWith('/api/members/')&&method==='PUT')return json(JSON.parse(String(options.body||'{}')));
  if(url.pathname==='/api/members')return json({members:[]});
  if(url.pathname==='/api/member-mentions')return json({mentions:[]});
  if(url.pathname==='/api/notebooks')return json(data.books);
  const match=url.pathname.match(/^\/api\/notes\/([^/]+)$/);
  if(match){
   const index=data.details.findIndex(n=>n.id===decodeURIComponent(match[1]));const note=data.details[index]||data.notes.find(n=>n.id===decodeURIComponent(match[1]));
   if(!note)return json({error:'這個案例沒有這篇筆記。'},404);
   if(method==='PATCH'){const change=JSON.parse(String(options.body||'{}'));Object.assign(note,change);data.notes=data.notes.map(n=>n.id===note.id?{...n,...change}:n);if(index>=0)data.details[index]=note;return json(note);}
   if(method==='DELETE'){data.notes=data.notes.filter(n=>n.id!==note.id);return json({ok:true});}
   return json(note);
  }
  if(method!=='GET'&&method!=='HEAD')return json({error:'這項操作需要完整工作區；本案例保留在目前狀態。'},409);
  return nativeFetch(input,options);
 };
 
 class LocalEvents extends EventTarget {
  static CONNECTING=0;static OPEN=1;static CLOSING=2;static CLOSED=3;readyState=1;url:string;onopen:any;onclose:any;onerror:any;onmessage:any;
  constructor(url:string|URL){super();this.url=String(url);queueMicrotask(()=>{this.onopen?.(new Event('open'));this.dispatchEvent(new Event('open'));});}
  send(){}close(){this.readyState=3;}
 }
 window.WebSocket=LocalEvents as any;
 const dispose=()=>{disposed=true;for(const stop of pending)stop();};window.addEventListener('pagehide',dispose,{once:true});
 (window as any).__lab={id,expectedCount:data.total,requests,ready:false,expectedTitles:data.notes.map(n=>n.title),dispose};
 createRoot(root).render(<App/>);
 const wait=async(selector:string)=>{for(let i=0;i<100;i++){const el=document.querySelector<HTMLElement>(selector);if(el)return el;await new Promise(r=>setTimeout(r,50));}throw Error('Fixture setup missing '+selector);};
 if(!['boot-loading','boot-error','access'].includes(id)){
  await wait('#workspace-note-list');
  if(['search','no-results','search-loading','request-error'].includes(id)){
   (await wait('.list-filter-toggle')).click();const input=await wait('.list-search input') as HTMLInputElement;
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,id==='no-results'?'不存在的交接日期':'河岸');input.dispatchEvent(new Event('input',{bubbles:true}));
   await new Promise(r=>setTimeout(r,300));
  }
  if(id==='selection-empty'||id==='selection-some'){
   (await wait('.select-loaded')).click();await new Promise(r=>setTimeout(r,50));
   if(id==='selection-some'){const boxes=[...document.querySelectorAll<HTMLInputElement>('.note-select')];boxes.slice(0,2).forEach(e=>e.click());}
  }
  if(id==='page-loading'||id==='page-error'){const list=await wait('#workspace-note-list');list.scrollTop=list.scrollHeight;list.dispatchEvent(new Event('scroll'));await new Promise(r=>setTimeout(r,100));}
  const top=Number(initial.searchParams.get('__scroll')||0);if(top){const list=await wait('#workspace-note-list');list.scrollTop=top;list.dispatchEvent(new Event('scroll'));}
 }
 await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
(window as any).__lab.ready=true;
let userScrollUntil=0;
for(const type of ['wheel','pointerdown','touchstart','keydown'])window.addEventListener(type,()=>{userScrollUntil=Date.now()+1200;},{capture:true,passive:true});
document.addEventListener('scroll',event=>{const target=event.target as HTMLElement;if(target?.id==='workspace-note-list'&&Date.now()<userScrollUntil)parent.postMessage({kind:'lab-scroll',id,top:target.scrollTop},'*');},true);
 parent.postMessage({kind:'lab-ready',id},'*');
 window.addEventListener('message',event=>{
  if(event.source!==parent)return;
  if(event.data?.kind==='lab-scroll-request')parent.postMessage({kind:'lab-scroll',id,top:document.querySelector('#workspace-note-list')?.scrollTop||0},'*');
  if(event.data?.kind==='lab-dispose')dispose();
 });
 window.addEventListener('keydown',event=>{
  const target=event.target as HTMLElement;
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||target.closest('input,textarea,select,[contenteditable=true]'))return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','h','H'].includes(event.key)){parent.postMessage({kind:'lab-key',key:event.key},'*');}
 });
}
