import {open,root,close} from './lab.mjs'
try{
 const p=await open(1440,900);await p.goto(root)
 await p.setContent('<textarea autofocus></textarea>')
 await p.locator('textarea').waitFor()
 await p.keyboard.insertText('Base')
 await p.keyboard.press('End')
 await p.keyboard.type(' go')
 await p.keyboard.press('Control+z')
 console.log('Native undo in plain textarea:',await p.locator('textarea').inputValue())
}finally{await close()}
