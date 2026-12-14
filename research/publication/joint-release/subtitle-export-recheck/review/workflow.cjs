const env=require('./actions.cjs'),{execute,restore,inspect,video,event,shot,save,button,act,dir,path,fs,input,example}=env;
const field=(p,name)=>p.getByRole('textbox',{name,exact:true});
async function info(p,label,sc=false){
 await p.waitForTimeout(160);
 const v=await video(p);let dat={label,media:v,selection:await p.getByRole('heading',{name:/Cue \d+ \/ \d+/}).innerText(),start:await field(p,'Start').inputValue(),end:await field(p,'End').inputValue(),value:await field(p,'Caption text').inputValue(),undo:await button(p,/^Undo/).getAttribute('aria-label'),width:await p.evaluate(()=>document.documentElement.scrollWidth),playhead:await p.getByRole('slider').inputValue(),status:await p.getByRole('status').allInnerTexts()};
 event('state',dat);if(sc)await shot(p,label);save(label+'.txt',await p.locator('body').ariaSnapshot());return dat
}
async function download(p,type,label){
 if(type==='json')await act(p,'Files');
 const n=type==='vtt'?/^Download VTT/:type==='srt'?/^Download SRT/:'Download project JSON';
 const [d]=await Promise.all([p.waitForEvent('download'),act(p,n)]);
 const filepath=path.join(dir,label+'.'+type);await d.saveAs(filepath);
 const file=fs.readFileSync(filepath,'utf8');
 event('download',{requested:type,filename:d.suggestedFilename(),saved:path.basename(filepath),sameAsReference:type==='json'?null:file===fs.readFileSync(path.join(input,'evening-final.'+type),'utf8')});
 if(await p.getByRole('dialog').isVisible())await act(p,'Close');return filepath
}
async function inputText(p,name,s,commit='Tab'){
 const box=field(p,name);
 await act(p,box);event('keyboard',{name,keys:['Control+a','insertText',commit],value:s});
 await p.keyboard.press('Control+a');await p.keyboard.insertText(s);await p.keyboard.press(commit);await p.waitForTimeout(180)
}
async function observeTouch(p){
 await p.exposeFunction('observePointer',e=>event('trustedPointer',e));await p.evaluate(()=>document.addEventListener('pointerdown',e=>window.observePointer({isTrusted:e.isTrusted,kind:e.pointerType,x:e.clientX,y:e.clientY,label:(e.target.closest('button')||e.target).getAttribute('aria-label')||e.target.textContent.slice(0,35)}),true))
}
async function reopen(p,label){
 await p.reload({waitUntil:'load'});await p.waitForTimeout(600);save(label+'-first.txt',await p.locator('body').ariaSnapshot());await shot(p,label+'-first');if(!await field(p,'Start').isVisible()){await inspect(p,label+'-reopen-ui');return false}
 await info(p,label,true);return true
}
module.exports={...env,info,download,inputText,field,observeTouch,reopen};
