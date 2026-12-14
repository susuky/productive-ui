import {run} from './harness.mjs'
await run(async open=>{
 const p=await open()
 for(const lines of [[],['updatePreview(rowButton(selected),selected);'],['renderInput();'],['updatePreview(rowButton(selected),selected);','renderInput();'],['updatePreview(rowButton(selected),selected);','renderInput();','notify(','remember();'],['all']]){
  await p.reload()
  await p.getByRole('button',{name:/Edit guide.intro/}).click()
  await p.evaluate(lines=>{
   const fn=onEdit.toString().split('\n').filter(line=>!lines.some(s=>line.includes(s))).join('\n')
   target.oninput=lines.includes('all')?null:(0,eval)('('+fn+')')
  },lines)
  await p.keyboard.type('Suivant',{delay:35})
  await p.keyboard.press('Control+z')
  console.log('without',lines,await p.inputValue('#target'))
  await p.keyboard.press('Control+a')
  await p.keyboard.press('Backspace')
 }
})
