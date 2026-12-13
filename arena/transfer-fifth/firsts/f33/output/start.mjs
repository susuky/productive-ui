import {browser,startup} from './common.mjs'
try {
 for (const [w,h] of [[1280,800],[390,640],[320,480]]) {
  const {p,context,snap,open,act,docTap,state}=await startup(w,h,w<600)
  await snap('entry')
  await open()
  console.log(w,await state())
  await docTap(78,81)
  console.log('selected',await state())
  if(w===1280){
   await docTap(116,82,true)
   await act('#palette #js-se-palette [data-rgb="#0000ff"]')
   console.log('changed',await state())
   await act('#tool_undo')
   console.log('undo',await state())
  }
  await snap('initial')
  await context.close()
 }
} finally { await browser.close() }
