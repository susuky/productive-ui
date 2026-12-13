const {launch,editor,snapshot,selection}=require('../replay-support/editor.cjs')
const fs=require('node:fs')
const write=(file,data)=>fs.writeFileSync(file,data,{flag:'wx'})
if(!fs.existsSync('jewel.svg'))write('jewel.svg',fs.readFileSync('a.svg','utf8').replace('<g id="atlas"><title>Sky</title>','').replace('</g></svg>','</svg>'))
const more=process.argv.slice(2)
;(async()=>{const browser=await launch();try{
const errors=[]
const {page:p,open,act,settle}=await editor(browser,'../reviewed-v12/site',[1440,900],errors)
const view=async(sel)=>p.locator(sel).first().evaluate(e=>(e.outerHTML+' '+(e.shadowRoot?.innerHTML||'')).replace(/<style.*?<\/style>/sg,'').slice(0,2500))
const info=async()=>p.evaluate(()=>{const c=window.svgEditor.svgCanvas;let a=document.activeElement;let foc=a.id;while(a.shadowRoot?.activeElement){a=a.shadowRoot.activeElement;foc+='>'+(a.id||a.nodeName)}return {foc,selection:c.getSelectedElements().map(e=>e?.id),mode:c.getMode(),layer:c.getCurrentDrawing().getCurrentLayerName(),history:[c.undoMgr.getUndoStackSize(),c.undoMgr.getRedoStackSize(),c.undoMgr.getNextUndoCommandText()],svg:document.querySelector('#svgcontent').outerHTML.slice(0,1400)}})
const vis=async()=>p.evaluate(()=>Array.from(document.querySelectorAll('[id],button,input')).filter(e=>e.getBoundingClientRect().height>0&&e.getBoundingClientRect().width>0).map(e=>(e.id||e.nodeName)+(e.nodeName==='BUTTON'?':'+e.innerText:'')).join(' '))
const shot=n=>p.screenshot({path:n+'.png'})
const click=async sel=>{await act(sel);await settle()}
const press=async key=>{await p.keyboard.press(key);await settle()}
const double=async s=>{await p.locator(s).dblclick();await settle()}
const svg='#svgcontent #'
await open('jewel.svg','lark')
for(const action of more){try{const val=await eval('(async()=>('+action+'))()');if(val!==undefined)console.log(action,val)}catch(e){console.log(e.message);break}}
console.log(errors)
}finally{await browser.close()}})()
