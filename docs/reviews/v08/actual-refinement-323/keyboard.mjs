import {connect,capture,fs,evidence} from './lib.mjs';
const [port='26370',prefix='before']=process.argv.slice(2);
const {page}=await connect(Number(port)); await page.bringToFront();
await page.getByRole('textbox',{name:'筆記內容',exact:true}).waitFor({timeout:30000});
const results=[];
async function measure(action,shot=false){
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const value=await page.evaluate(()=>{
  const editor=document.querySelector('[role=textbox][aria-label="筆記內容"]'),surface=editor?.closest('.note-workspace'),toolbar=surface?.querySelector('.block-formatting');
  const sel=getSelection();let caret=null;
  if(sel?.focusNode&&editor?.contains(sel.focusNode)){const r=document.createRange();r.setStart(sel.focusNode,sel.focusOffset);r.collapse(true);caret=r.getBoundingClientRect().toJSON();}
  const s=surface?.getBoundingClientRect(),t=toolbar?.getBoundingClientRect();
  const top=Math.max(s?.top||0,visualViewport?.offsetTop||0,t&&t.bottom>0&&t.top<innerHeight?t.bottom:0)+8;
  const bottom=Math.min(s?.bottom||innerHeight,(visualViewport?.offsetTop||0)+(visualViewport?.height||innerHeight))-16;
  return{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize,body:getComputedStyle(document.body).fontSize,editorFont:editor?getComputedStyle(editor).fontSize:null,docWidth:document.documentElement.scrollWidth,focus:document.activeElement?.getAttribute('aria-label'),caret,bounds:{top,bottom},visible:!!caret&&caret.top>=top-1&&caret.bottom<=bottom+1,scrollTop:surface?.scrollTop,toolbar:t?.toJSON(),text:editor?.innerText};
 });
 results.push({action,...value});fs.writeFileSync(evidence+'/'+prefix+'-keyboard.json',JSON.stringify(results,null,2));
 if(shot)await capture(page,prefix+'-'+action);
 console.log(JSON.stringify({action,visible:value.visible,caret:value.caret?.top,scroll:value.scrollTop,width:value.width,docWidth:value.docWidth}));
}
await page.setViewportSize({width:1440,height:900});
const e=page.getByRole('textbox',{name:'筆記內容',exact:true});await e.focus();
await page.keyboard.press('Control+End');await measure('keyboard-end1440',true);
await page.keyboard.press('Control+Home');await measure('keyboard-home1440',true);
await page.mouse.move(900,500);await page.mouse.wheel(0,900);
await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
await page.keyboard.press('Control+Home');await measure('keyboard-home-after-reading1440',true);
await page.keyboard.press('Control+End');await measure('keyboard-end-after-reading1440',true);
for(let i=0;i<65;i++){await page.keyboard.press('ArrowUp');await measure('arrow-up-'+(i+1));}
await capture(page,prefix+'-arrow-up-long1440');
for(let i=0;i<65;i++){await page.keyboard.press('ArrowDown');await measure('arrow-down-'+(i+1));}
await capture(page,prefix+'-arrow-down-long1440');
console.log('KEYBOARD_FINISHED '+results.filter(x=>!x.visible).length+' hidden of '+results.length);process.exit(0);
