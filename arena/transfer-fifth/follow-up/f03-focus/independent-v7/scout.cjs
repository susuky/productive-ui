const {launch, editor, snapshot, selection}=require('../replay-support/editor.cjs'),fs=require('fs')
;(async()=>{const browser=await launch(); try{
const w=Number(process.argv[2]||320), prefix=process.argv[3],errors=[]
const {page:p,open,save,act:a,settle:s}=await editor(browser,'../reviewed-v7/site',[w,({320:480,390:640,1440:900})[w]],errors)
p.setDefaultTimeout(2400)
const dump=async key=>{
await s();await p.screenshot({path:prefix+'-'+key+'.png'});console.log(key,await snapshot(p),await p.evaluate(()=>[document.activeElement.id,document.activeElement.shadowRoot?.activeElement?.outerHTML,document.getElementById('svgcontent')?.outerHTML?.slice(0,1250)]))}
const ui=async()=>console.log(await p.evaluate(()=>[...document.querySelectorAll('[id]')].filter(e=>e.offsetWidth>0&&e.offsetHeight>0&&e.tagName!=='SPAN'&&!e.id.includes('color_')).map(e=>{const b=e.getBoundingClientRect();return [e.id,[b.x,b.y,b.width,b.height].map(Math.round).join(' '),e.getAttribute('aria-label')||e.title||''].join(' ')}).join('\n')))
const wait=t=>p.waitForTimeout(t)
try{await eval('(async()=>{'+process.argv[4]+'})()')}catch(e){console.log(e);await dump('error')}
console.log('errors',errors)
}finally{await browser.close()}})()
