const {run,file}=require('./base.cjs')
async function probe({p,c,cd,click,key,shot,dump,loc,fresh,log,touch,width,label}){
await click('#storage_ok');await click('#main_button');const fc=p.waitForEvent('filechooser',{timeout:2200}).catch(()=>null);await click('#tool_open');const f=await fc;if(f){await f.setFiles(file('lantern.svg'));await p.waitForTimeout(160);await shot('opened');}else console.log('No file chooser', await p.evaluate(()=>typeof window.showOpenFilePicker))
const check=async n=>{const data=await p.evaluate(()=>[document.activeElement.localName,document.activeElement.id,document.querySelector('#text').value,document.querySelector('#text').selectionStart, document.querySelector('#text').selectionEnd,document.querySelector('#text').selectionDirection,document.querySelector('#word').textContent,[...document.querySelectorAll('#svgroot [id]')].map(e=>e.id).filter(s=>s.match(/cursor|text|select.*ext|highlight/i))]);log(n,data);console.log(n,data)}
if(touch){await click('#word');await click('#word')}else await loc('#word').dblclick()
await check('dbl');await p.waitForTimeout(120);await check('after');if(!await p.evaluate(()=>document.activeElement.id==='text')){await click('#tool_text');await click('#word');await check('tool');await p.waitForTimeout(120);await check('aftertool')}
await key('Home');await key('ArrowRight');await key('Shift+ArrowRight');await key('Shift+ArrowRight');await check('range');await shot('range');await p.keyboard.type('WX');await check('typed');await key('Control+z');await check('undo1');await key('Control+z');await check('undo2');await shot('undo2');console.log(await dump('[id*=cursor], [id*=text], [id*=selection]'))
}
;(async()=>{for(const width of [1440,320])await run(probe,{width,label:'active'+width})})()
