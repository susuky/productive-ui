async def text_endpoint(page,needle,name):
 result=await page.evaluate("""needle=>{
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;const matches=[];
 while(n=w.nextNode()){if(n.parentElement?.closest('script,style,template'))continue;const i=n.textContent.lastIndexOf(needle);if(i<0)continue;const range=document.createRange();range.setStart(n,i);range.setEnd(n,i+needle.length);const rs=[...range.getClientRects()];if(!rs.length)continue;const r=rs.at(-1);let visible=r.width>0&&r.height>0&&r.x>=-1&&r.right<=innerWidth+1&&r.y>=-1&&r.bottom<=innerHeight+1;const clips=[];for(let e=n.parentElement;e;e=e.parentElement){const c=getComputedStyle(e),b=e.getBoundingClientRect();if(/hidden|auto|scroll|clip/.test(c.overflowY)&&e.clientHeight&&!(e===document.body||e===document.documentElement)){if(r.y<b.y-1||r.bottom>b.bottom+1){visible=false;clips.push({tag:e.tagName,id:e.id,axis:'y',top:b.y,bottom:b.bottom})}}if(/hidden|auto|scroll|clip/.test(c.overflowX)&&e.clientWidth){if(r.x<b.x-1||r.right>b.right+1){visible=false;clips.push({tag:e.tagName,id:e.id,axis:'x',left:b.x,right:b.right})}}}matches.push({parent:n.parentElement.tagName,rect:{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom},visible,clips});}
 return {needle,matches};
 }""",needle)
 (EV/(name+'-endpoint.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 emit('endpoint',{'name':name,**result})
async def prepare_view(k,p):
 if k=='A':
  if not await p.get_by_text('編輯',exact=True).is_visible():await p.locator('button').filter(has_text=DATA['A']['bean']).first.click()
 elif k=='P':
  for s in [p.locator('summary[aria-label="展開或收起完整課程名稱"]'),p.locator('summary').filter(has_text='課程備註')]:
   if not await s.evaluate('(e)=>e.parentElement.open'):await s.click()
 elif k=='G':
  if not await p.get_by_text('修改紀錄',exact=True).is_visible():await p.locator('button').filter(has_text=DATA['G']['borrower']).first.click()
 elif k=='H':
  if not await p.locator('#note-body').is_visible():await p.locator('button').filter(has_text=DATA['H']['title']).first.click()
async def run_matrix(k):
 p=TEST[k]
 for w,h in [(1440,900),(1024,768),(390,844),(320,568),(390,420)]:
  await restore_fonts(p)
  await p.set_viewport_size({'width':w,'height':h})
  await p.wait_for_timeout(160)
  await prepare_view(k,p)
  await p.evaluate("()=>{window.scrollTo(0,0);for(const e of document.querySelectorAll('*'))if(e instanceof HTMLElement&&e.scrollTop)e.scrollTop=0;}")
  name=k+'-matrix-'+str(w)+'x'+str(h)
  await capture(p,name+'-normal')
  await double_fonts(p,name)
  await capture(p,name+'-2x')
  if k=='H':
   await p.locator('#note-body').click()
   await p.keyboard.press('Control+End')
   emit('text-field-end',{'name':name,'exactBody':await p.locator('#note-body').input_value()==DATA['H']['body']})
  else:
   await p.mouse.move(w*.70,h*.60)
   await p.mouse.wheel(0,20000)
   await p.wait_for_timeout(200)
  await capture(p,name+'-2x-end')
  if k in ['A','P','G']:
   text=DATA[k]['notes' if k=='A' else 'note']
   await text_endpoint(p,text[-32:],name)
  if k=='A':
   await p.get_by_text('編輯',exact=True).click()
   await p.locator('[name=bean]').wait_for(state='visible')
   await double_fonts(p,name+'-edit')
   await capture(p,name+'-edit-2x')
   await p.locator('#saveNote').click()
  elif k=='P':
   await p.locator('#add-registration').click()
   await p.get_by_label('學員姓名').wait_for(state='visible')
   await double_fonts(p,name+'-register')
   await capture(p,name+'-register-2x')
   await p.get_by_text('返回',exact=True).click()
  elif k=='G':
   await p.get_by_text('記錄歸還',exact=True).click()
   await p.locator('#confirm-return').wait_for(state='visible')
   await double_fonts(p,name+'-return')
   await capture(p,name+'-return-2x')
   await p.get_by_role('button',name='關閉',exact=True).click()
  elif k=='H':
   await p.locator('#save-note').click()
   await capture(p,name+'-saved-2x')
  emit('matrix-step',{'product':k,'viewport':[w,h],'complete':True})
 await restore_fonts(p)
 await p.set_viewport_size({'width':1440,'height':900})
