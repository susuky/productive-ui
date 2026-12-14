const {open,snapshot,drag,chromium,path,fs}=require('./play.cjs')
const results=[]
async function run(browser,mode,again){
 const p=await open(browser,'joined','inline',320,480)
 try{
 if(mode==='gesture')await p.addStyleTag({content:'#controls input{touch-action:manipulation}'})
 if(mode==='bound')await p.addStyleTag({content:'#controls input{touch-action:none}'})
 if(mode==='native')await p.evaluate(()=>document.querySelector('#av').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='a'){e.preventDefault();e.target.select()}}))
 if(mode==='text'){await p.evaluate(()=>document.querySelector('#av').type='text')}
 await p.tap('#av');await p.keyboard.press('Control+a');await p.keyboard.type('41.5',{delay:34})
 await p.keyboard.press('Escape');await p.keyboard.press('Tab')
 const before=await snapshot(p)
 if(mode==='wait')await p.waitForTimeout(450)
 if(mode==='key')await p.keyboard.press('Shift+Tab');else await p.tap('#av')
 await p.keyboard.press('Control+a')
 const current=await p.evaluate(()=>[String(document.getSelection()),document.activeElement.value,document.activeElement.selectionStart,document.activeElement.selectionEnd])
 await p.keyboard.type('59.2',{delay:34})
 const typed=await snapshot(p)
 await p.keyboard.press('Tab');const after=await snapshot(p)
 results.push({mode,again,before,current,typed,after})
 console.log(mode,again,current,typed.fields,after.position)
 }finally{await p.context().close()}
}
;(async()=>{const browser=await chromium.launch({args:['--disable-gpu']});try{for(let i=0;i<3;i++)for(const pair of [['gesture','bound'],['native']])await Promise.all(pair.map(mode=>run(browser,mode,i)))}finally{fs.writeFileSync(path.join(__dirname,'rhythm-2.json'),JSON.stringify(results,null,1));await browser.close()}})()
