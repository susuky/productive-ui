async def normal_text(page):
 await page.evaluate("document.getElementById('review185-text2x')?.remove()")

async def text2x(page,name):
 await normal_text(page)
 scan="""() => {function path(e){if(e===document.documentElement)return 'html';const a=[];while(e&&e!==document.documentElement){let i=1,p=e;while(p=p.previousElementSibling)if(p.tagName===e.tagName)i++;a.unshift(e.tagName.toLowerCase()+':nth-of-type('+i+')');e=e.parentElement;}return 'html>'+a.join('>');}return [...document.body.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&r.width>0&&r.height>0&&(Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName));}).map(e=>{let s=getComputedStyle(e),r=e.getBoundingClientRect();return {path:path(e),tag:e.tagName,text:(e.innerText||e.value||e.getAttribute('aria-label')||'').slice(0,160),font:parseFloat(s.fontSize),line:s.lineHeight,rect:{x:r.x,y:r.y,w:r.width,h:r.height}};});}"""
 before=await await page.evaluate(scan)
 root_before=await await page.evaluate("()=>({font:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom})")
 css='html{font-size:16px!important;zoom:1!important;}\n'
 for v in before:
  css+=v['path']+'{font-size:'+str(v['font']*2)+'px!important;'+('line-height:'+str(float(v['line'][:-2])*2)+'px!important;' if v['line'].endswith('px') else '')+'}\n'
 await page.evaluate("(css)=>{let s=document.createElement('style');s.id='review185-text2x';s.textContent=css;document.head.append(s);}",css)
 after=await await page.evaluate("""paths=>paths.map(path=>{const e=document.querySelector(path);if(!e)return {path,missing:true};const s=getComputedStyle(e),r=e.getBoundingClientRect();return {path,font:parseFloat(s.fontSize),line:s.lineHeight,visible:e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),rect:{x:r.x,y:r.y,w:r.width,h:r.height}}})""",[v['path'] for v in before])
 pairs=[]
 for b,a in zip(before,after):
  pairs.append({'before':b,'after':a,'font_ratio':None if a.get('missing') else a['font']/b['font'],'finite_line_ratio':None if not b['line'].endswith('px') or a.get('missing') else float(a['line'][:-2])/float(b['line'][:-2])})
 visible_after=await await page.evaluate(scan);baseline_paths={v['path'] for v in before}
 report={'method':'Head stylesheet only; checkVisibility plus nonzero rect; all rendered text-bearing and form elements including scroll content, excluding closed details; html 16px and zoom 1','before_root':root_before,'pairs':pairs,'visible_after_uncovered':[v for v in visible_after if v['path'] not in baseline_paths],'coverage':{'count':len(before),'font2x':sum(p['font_ratio'] is not None and abs(p['font_ratio']-2)<.00001 for p in pairs),'finite_line_count':sum(p['finite_line_ratio'] is not None for p in pairs),'finite_line2x':sum(p['finite_line_ratio'] is not None and abs(p['finite_line_ratio']-2)<.00001 for p in pairs),'normal_line_count':sum(p['before']['line']=='normal' for p in pairs)},'root':await page.evaluate("()=>({font:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom})")}
 (E/'raw'/(name+'-coverage.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 await snap(page,name,False)
 print(json.dumps({'name':name,'coverage':report['coverage'],'uncovered_after':len(report['visible_after_uncovered']),'root':report['root']}),flush=True)
 return report
