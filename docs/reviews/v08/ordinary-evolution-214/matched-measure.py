ctx_match=browser('matched-final',extension=ART/'zoom-tool')
pages_match=open_products(ctx_match,24571,'matched')
pages=pages_match
for k in paths:
 import_native(k,EV/'native'/(k+'-input.json'));export_native(k,'matched-input');compare_files(k,'input','matched-input','matched-initial')
audit_source=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export ','')
measure_source=(ROOT/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export ','')
text_source=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
axe_source=(ROOT/'node_modules/axe-core/axe.min.js').read_text()
(EV/'audits').mkdir(exist_ok=True);(EV/'benchmarks').mkdir(exist_ok=True)
def open_work(k,p,ctx,which):
 reset_view(p,ctx);close_overlays(p)
 if k=='stillwork':
  p.locator('button[data-scene="editor"]:visible').click();p.locator('[data-note="1"]').click()
  if p.locator('#preview-note').inner_text().strip() in ['Read','Preview']:p.locator('#preview-note').click()
 elif k=='bookshop':p.get_by_role('button',name='書目管理',exact=True).click()
 elif k=='photography':p.goto(p.url.split('#')[0]+'#inquiry')
 elif k=='morrow':p.locator('[data-job="MP-1043"]').click()
 elif k=='frame':p.get_by_role('button',name=re.compile('新店外婆的肖像')).click()
 reset_view(p,ctx)
def measure(k,p,which,label):
 region={'stillwork':'.editor-panel','bookshop':'dialog[open]' if which=='before' else '#main','photography':'#inquiry-view','morrow':'#work','frame':'#detail-pane'}[k]
 metrics=p.evaluate('opts=>{'+measure_source+';return measureWorkspace(opts)}',{'workspace':region})
 metrics['controls']=p.locator('input,select,textarea').evaluate_all("(es)=>es.filter(e=>e.getBoundingClientRect().width).map(e=>{let r=e.getBoundingClientRect();return {id:e.id,name:e.name,type:e.type,top:r.top,bottom:r.bottom,width:r.width,height:r.height,fullFirstScreen:r.top>=0&&r.bottom<=innerHeight}})")
 if k=='stillwork':metrics['attachments']=p.locator('#note-images').evaluate('(e)=>({count:e.children.length,height:e.getBoundingClientRect().height,top:e.getBoundingClientRect().top})')
 if k=='frame':metrics['fullTitle']=p.locator('#title').input_value()
 (EV/'benchmarks'/f'{which}-{k}-{label}.json').write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
 event('matched-measure',product=k,which=which,label=label,workspace=metrics['workspaceShare'],overflow=metrics['pageOverflowPx'])
def audit(k,p,label):
 interface=p.evaluate('opts=>{'+audit_source+';return auditInterface(opts)}',{})
 p.evaluate(axe_source)
 axe=p.evaluate("async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return {violations:r.violations,incomplete:r.incomplete,passes:r.passes.map(x=>x.id)}}")
 (EV/'audits'/f'{k}-{label}.json').write_text(json.dumps({'interface':interface,'axe':axe},ensure_ascii=False,indent=2))
 print('AUDIT',k,label,'axe',[(v['id'],len(v['nodes']))for v in axe['violations']],'interface',len(interface.get('findings',[])))
for k in paths:
 for which,group,ctx in [('before',pages_before,ctx_before),('after',pages_match,ctx_match)]:
  p=group[k];open_work(k,p,ctx,which)
  for label,w,h,z in [('desktop',1440,900,1),('200',1440,900,2),('320',320,740,1)]:
   reset_view(p,ctx,w,h,z);shot(p,f'matched-{which}-{k}-{label}');measure(k,p,which,label)
   if which=='after':audit(k,p,label)
  reset_view(p,ctx)
 p=pages_match[k]
 for root in [True,False]:
  reset_view(p,ctx_match)
  enlarged=p.evaluate('async opts=>{'+text_source+';return await enlargeText(opts)}',{'factor':2,'includeRoot':root})
  label='text2-root' if root else 'text2-fixed-root'
  (EV/'audits'/f'{k}-{label}-application.json').write_text(json.dumps(enlarged,ensure_ascii=False,indent=2))
  shot(p,f'matched-after-{k}-{label}');audit(k,p,label)
  p.evaluate('()=>{'+text_source+';restoreText()}')
  print('TEXT2',k,label,enlarged['complete'],enlarged['fontMismatchCount'])
pages=pages_after
