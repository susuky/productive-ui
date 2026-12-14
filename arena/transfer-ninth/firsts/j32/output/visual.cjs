const check=require('./browser.cjs'),fs=require('node:fs')
const lintScript=fs.readFileSync('guide/scripts/shoot.mjs','utf8')
const lintPage=lintScript.slice(lintScript.indexOf('function lintPage() {'),lintScript.indexOf('async function lint()')).trim()
const suffix=process.argv[2]||'start'
check(async({page:p,width,mobile,press,snap,measure})=>{
 const $=q=>p.locator(q)
 const lint=async state=>{
    console.log(width,state,await measure(),await p.evaluate('('+lintPage+')()'))
 }
 await $('#rows li').first().waitFor()
 if(width!==390)await snap(suffix+'-list')
 await lint('list')
 if(mobile)await press($('#review'))
 else await p.keyboard.press('r')
 await $('#key').waitFor()
 await lint('editor')
 console.log('focus',await p.evaluate(()=>document.activeElement.id),'sheet',await $('#sheet').evaluate(s=>[s.scrollHeight,s.clientHeight]))
 if(width!==390)await snap(suffix+'-editor')
 await $('#target').fill('Hello {visitor}')
 await press($('#approve'))
 await lint('error')
 if(width===320)await snap(suffix+'-error')
})

