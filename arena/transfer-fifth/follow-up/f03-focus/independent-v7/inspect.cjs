const {launch, editor, snapshot, selection}=require('../replay-support/editor.cjs'),fs=require('fs')
;(async()=>{const browser=await launch(); try{
const w=Number(process.argv[2]||320),prefix=process.argv[3],errors=[]
const {page:p,open,save,act:a,settle:s}=await editor(browser,'../reviewed-v7/site',[w,({320:480,390:640,1440:900})[w]],errors)
p.setDefaultTimeout(2100)
const dump=async key=>{
await s();await p.screenshot({path:prefix+'-'+key+'.png'});console.log(key,(await snapshot(p)).history,await selection(p),await p.evaluate(()=>[document.activeElement.id,document.activeElement.shadowRoot?.activeElement?.outerHTML,Array.from(document.querySelectorAll('#svgcontent text')).map(t=>t.textContent),document.body.innerText.replace(/\n/g,' ').slice(-400)]))}
const ui=async(sel='button, input, [id]')=>console.log(await p.evaluate(sel=>{let arr=[];function read(root){for(const e of root.querySelectorAll('*')){if(e.offsetWidth&&e.offsetHeight&&e.matches(sel)){let b=e.getBoundingClientRect();arr.push([e.tagName,e.id||e.className,[b.x,b.y,b.width,b.height].map(Math.round).join(' '),e.getAttribute('aria-label')||e.title||'',(e.innerText??'').replaceAll('\n',' ').slice(0,55),e.value||''].join(' '))}if(e.shadowRoot)read(e.shadowRoot)}}read(document);return arr.join('\n')},sel))
const wait=t=>p.waitForTimeout(t)
try{await eval('(async()=>{'+process.argv[4]+'})()')}catch(e){console.log(e);await dump('error')}
console.log('errors',errors)
}finally{await browser.close()}})()
