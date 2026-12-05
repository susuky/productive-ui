import json, time
TRACE_JS = r'''() => {
 window.__inputTrace=[]; window.__traceNodeIds=new WeakMap(); let next=1;
 const info=e=>({tag:e?.tagName,name:e?.getAttribute?.('name'),label:e?.getAttribute?.('aria-label'),value:e?.value,node:e?(()=>{if(!window.__traceNodeIds.has(e))window.__traceNodeIds.set(e,next++);return window.__traceNodeIds.get(e)})():null,row:e?.closest?.('[data-draft-id]')?.dataset.draftId});
 const push=(type,e,extra={})=>window.__inputTrace.push({type,t:performance.now(),at:new Date().toISOString(),...info(e),dialogs:[...document.querySelectorAll('dialog,[role=dialog]')].map(x=>({tag:x.tagName,open:x.open,visible:!!x.getClientRects().length,text:x.textContent.slice(0,80)})),...extra});
 for(const type of ['pointerdown','click','keydown','beforeinput','input','change','blur','focus'])document.addEventListener(type,e=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target.closest?.('button'))push(type,e.target,{key:e.key,inputType:e.inputType,isTrusted:e.isTrusted})},true);
 for(const cls of [HTMLInputElement,HTMLTextAreaElement]){const d=Object.getOwnPropertyDescriptor(cls.prototype,'value');Object.defineProperty(cls.prototype,'value',{...d,set(v){const prev=d.get.call(this);d.set.call(this,v);if(prev!==String(v))push('value-set',this,{previous:prev,next:String(v),stack:new Error().stack.split('\n').slice(1,7)})}})}
 window.__traceMark=(mark)=>push('mark',null,{mark,values:[...document.querySelectorAll('.training-pending-row input')].filter(x=>x.getClientRects().length).map(info)});
}'''
def trace_start(p,label):
 global trace_requests
 trace_requests=[]
 p.evaluate(TRACE_JS)
 def capture(req):
  if req.method == 'POST' and req.url.endswith('/v1/sync/push'):
   trace_requests.append({'at':now(),'url':req.url,'method':req.method,'body':json.loads(req.post_data).get('operations', [])})
 p.on('request',capture)
 return capture

def trace_save(p,label):
 data={'at':now(),'url':p.url,'events':p.evaluate('window.__inputTrace'),'requests':trace_requests,'inputs':p.locator('.training-pending-row input:visible').evaluate_all('(xs)=>xs.map(x=>({name:x.name,label:x.getAttribute("aria-label"),value:x.value,row:x.closest("[data-draft-id]")?.dataset.draftId}))')}
 (E/(label+'-trace.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 emit({'trace':label,'events':len(data['events']),'requests':len(data['requests']),'inputs':data['inputs']})

def keys(loc,value):
 loc.click();loc.press('Control+A');loc.press_sequentially(str(value));loc.press('Tab')
