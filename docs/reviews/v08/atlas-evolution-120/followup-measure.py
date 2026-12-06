async def followup_measure(pg,stage):
 global page
 page=pg
 await pg.set_viewport_size({'width':320,'height':568})
 await double_text()
 rows=[]
 for index,label in [(0,'weight-reps'),(1,'mixed-weight-time-reps')]:
  row=pg.locator('.routine-block').nth(index).locator('.routine-set-table tbody tr').first
  await row.scroll_into_view_if_needed()
  await pg.screenshot(path=str(E/f'followup-{stage}-{label}-320x568-2x.png'))
  info=await row.evaluate("""e=>{
   const r=e.getBoundingClientRect();
   return {display:getComputedStyle(e).display,gridColumns:getComputedStyle(e).gridTemplateColumns,
    controls:[...e.querySelectorAll('input,select,button')].map(x=>{
     const s=getComputedStyle(x),b=x.getBoundingClientRect(),cell=x.closest('td');
     return {tag:x.tagName,label:x.getAttribute('aria-label'),value:x.value,font:s.fontSize,line:s.lineHeight,appearance:s.appearance,left:b.left,right:b.right,relativeTop:b.top-r.top,relativeBottom:b.bottom-r.top,width:b.width,height:b.height,cellGridColumn:cell&&getComputedStyle(cell).gridColumnStart,cellGridRow:cell&&getComputedStyle(cell).gridRowStart};
    })};
  }""")
  info['state']=label
  values=[x for x in info['controls'] if x['tag'] in ['INPUT','SELECT']]
  info['all_value_controls_within_horizontal_viewport']=all(x['left']>=0 and x['right']<=320 for x in values)
  rows.append(info)
 await restore_text()
 (E/f'followup-{stage}-targeted-layout.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
 return rows
