import {chromium} from 'playwright'
import fs from 'node:fs'
import {isDeepStrictEqual as same} from 'node:util'
import path from 'node:path'
const [tag,base,...ids]=process.argv.slice(2)
const dir=path.resolve(process.env.A,tag)
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--disable-gpu']})
const D=JSON.parse(fs.readFileSync('arena/mature-extension/judging/editor-versions/review-data.json','utf8'))
const input='arena/mature-extension/inputs/editor-versions/announcement.md'
const announcement=fs.readFileSync(input,'utf8')
const invalid=dir+'/invalid.json';fs.writeFileSync(invalid,JSON.stringify(D.invalid))
const results=[],linked=[], sameOrigin=base.startsWith('https:')
const write=()=>fs.writeFileSync(dir+'/results.json',JSON.stringify(results,null,2))
const ctx=async(w,h)=>b.newContext({viewport:{width:w,height:h},hasTouch:w<500,isMobile:w<500,deviceScaleFactor:1,acceptDownloads:true})
const shared=await ctx(1440,900)
let p,logs,id,fd,mob,sub,failures=0;
const L=s=>p.locator(s).first(), pause=ms=>p.waitForTimeout(ms)
const log=(event,details={})=>{logs.events.push({at:new Date().toISOString(),event,...details});write()}
const check=(test,ok,data={})=>{logs.checks.push({test,ok,...data});if(!ok)console.log(id,logs.w,'FAIL',test,JSON.stringify(data).slice(0,130));write()}
async function newPage(c,w,send){
 mob=w<500; sub=dir+'/'+id+'/'+w;fs.mkdirSync(sub,{recursive:true})
 logs={id,w,send,checks:[],events:[]};results.push(logs)
 p=await c.newPage();p.setDefaultTimeout(4100);p.setDefaultNavigationTimeout(60000)
 const l=logs
 p.on('dialog',async d=>{l.events.push({event:'browser-dialog',type:d.type(),message:d.message()});await d.accept()})
 p.on('pageerror',e=>l.events.push({event:'page-error',message:e.message}))
 p.on('response',r=>{if(r.status()>=400)l.events.push({event:'response-error',url:r.url(),status:r.status()})})
}
const cm=()=>p.locator('.CodeMirror').evaluate(n=>n.CodeMirror.getValue())
const snap=async(name)=>{await p.screenshot({path:sub+'/'+name+'.png'});log(name,await p.evaluate(()=>({draft:document.querySelector('.CodeMirror')?.CodeMirror.getValue(),title:document.title,heading:document.querySelector('#out h1')?.innerText,opened:document.querySelector('dialog[open]')?.innerText,visible:[...document.querySelectorAll('button:enabled,select,input')].filter(x=>x.getClientRects().length).map(e=>e.id||e.innerText?.slice(0,55)),first:[innerWidth,innerHeight,document.documentElement.scrollWidth]})))}
const click=async target=>{const t=typeof target==='string'?L(target):target;log('target',{selector:String(t)}); if(mob)await t.tap();else await t.click()}
const chooser=async(file)=>{let [a]=await Promise.all([p.waitForEvent('filechooser'),click('#openbutton')]);await a.setFiles(file);log('open',{file})}
const go=async url=>{const res=await p.goto(url,{waitUntil:'domcontentloaded'});log('goto',{url:p.url(),code:res.status()});await p.locator('.CodeMirror').first().waitFor();await p.evaluate(()=>document.fonts.ready);await pause(180)}
const native=async (key,kind,selector)=>{const [d]=await Promise.all([p.waitForEvent('download'),click(selector)]);const file=sub+'/'+key+'/'+d.suggestedFilename();await d.saveAs(file);const text=fs.readFileSync(file,'utf8'); log('download',{file:path.relative(dir,file),suggested:d.suggestedFilename(),kind});return{file,text,data:kind==='json'?JSON.parse(text):null}}
const versions=async()=>{if(!await L('#versions[open]').isVisible())await click('#versions-button');await pause(130)}
const close=async()=>{if(await L('#versions[open]').isVisible()){await click('#close-versions:visible,#versions-close:visible');await pause(100)}}
const bundle=async key=>{await versions(); const v=await native(key,'json','#export-json:visible,#export:visible,#export-versions:visible');await close();return v}
const reset=async text=>{await click('.CodeMirror-code pre');await p.keyboard.press('Control+a');await p.keyboard.insertText(text);await pause(220);check('CodeMirror input',await cm()===text)}
const save=async (name,key)=>{await versions();if(await L('#version-name').isHidden()&&await L('[aria-label="Back to versions"]').isVisible())await click('[aria-label="Back to versions"]')
await click('#version-name');await p.keyboard.insertText(name);await pause(80);const value=await L('#version-name').inputValue();await snap(key+'-first-input');check('First name input',value===name,{value});await p.keyboard.press('Enter');await pause(180);await close()}
const first=async()=>{await versions();if(await L('#version-picker').isVisible()){const opts=await L('#version-picker').evaluate(n=>[...n.options].map(o=>[o.value,o.text]));log('choices',{opts});await L('#version-picker').selectOption(opts.at(-1)[0])}else{const choices=p.locator('#saved-list button:visible, #version-list button:visible, #history button:visible');log('choices',{options:await choices.allTextContents()});await click(choices.last())}await pause(180);await snap('compare');let t=await L('#versions').innerText();check('Compare line pair and unchanged draft',t.includes('17:00')&&t.includes('17:45')&&await cm()===D.draft,{text:t.slice(0,880)});await click('#restore:visible,#restore-version:visible');await pause(260);await snap('restore');check('Restore title, preview and first same-name version',await cm()===D.versionA&&(await p.title()).includes('Harbor')&&((await L('#out h1').textContent())||'').includes('Harbor'));await p.keyboard.press('Control+z');await pause(220);await snap('undo');check('Native one Undo',await cm()===D.draft)}
const accept='#accept-transfer:visible,#confirm-import:visible,#replace:visible,button[value="replace"]:visible'
const cancel='#cancel-transfer:visible,#cancel-import:visible,#cancel:visible,button[value="cancel"]:visible'
const downloadBoth=async key=>{const old=await cm();await click('#savebutton');const md=await native(key+'-md','md','#saveas-markdown');check('Markdown file content',old===md.text,{expected:old,actual:md.text});await pause(80);const html=await L('#out').innerHTML();await click('#savebutton');const h=await native(key+'-html','html','#saveas-html');check('HTML file equals preview',html===h.text,{length:h.text.length})}
const bs=async()=>{await click('#browsersavebutton');await pause(300);await snap('browser-save');if(await L('.sweet-alert .confirm').isVisible())await click('.sweet-alert .confirm');await pause(340)}
const protectedState=async(previous,why)=>{const cur=await bundle(why);check(why,same(previous,cur.data),{saved:cur.data})}
for(id of ids.length?ids:['u01','u02','u03','u04']){
 let sender=sameOrigin?shared:await ctx(1440,900), link, baseline, exportFile
 await newPage(sender,1440,true)
 try{
 await p.goto(base+'mature-extension-study.html',{waitUntil:'domcontentloaded'}); await click('a[href$="run=mature-'+id+'"]')
 const entry=p.getByRole('link',{name:'Open isolated preview',exact:true});await entry.waitFor()
 await click(entry);await p.locator('.CodeMirror').waitFor({timeout:45000});await p.evaluate(()=>document.fonts.ready);await pause(220)
 link=p.url();logs.link=link
 check('Different runs start fresh',await cm()==='# New Document',{initial:await cm(),keys:await p.evaluate(()=>Object.keys(localStorage))})
 await chooser(input);await pause(310);await snap('open');check('Open announcement exact',await cm()===announcement)
 await downloadBoth('opening')
 for(const k of ['readbutton','nightbutton','spellbutton']){
 const state=()=>L('#'+k).evaluate(n=>[n.className,n.getAttribute('aria-pressed'),document.body.className,document.querySelector('#in').className])
 const pre=await state();await click('#'+k);await pause(160);const active=await state();await snap(k);await click('#'+k);await pause(150);const post=await state();check(k, !same(pre,active)&&same(pre,post),{pre,active,post})
 }
 await click('#sharebutton');await pause(170);const share=p.url();log('created share link',{url:share})
 const other=await ctx(1440,900),op=await other.newPage();await op.goto(share,{waitUntil:'domcontentloaded'});await op.locator('.CodeMirror').waitFor({state:'attached'});await op.waitForTimeout(260);await op.screenshot({path:sub+'/share-open.png'});check('Share reopened in separate context',await op.locator('.CodeMirror').evaluate(n=>n.CodeMirror.getValue())===announcement);await other.close()
 await p.reload({waitUntil:'domcontentloaded'});await go(link);baseline=D.baseline+'Reserved for '+id+'\n';await reset(baseline);await bs()
 await reset(D.versionA);await save(D.sameName,'first');await reset(D.versionB);await save(D.sameName,'second');await reset(D.draft);await first();await downloadBoth('undo')
 exportFile=await bundle('export');let f=exportFile.data
 check('Transfer exact names, IDs and untouched snapshot',f.draft===D.draft&&f.versions.length===2&&f.versions[0].id!==f.versions[1].id&&f.versions.every((v,i)=>!!v.id&&v.name===D.sameName&&v.text===(i?D.versionB:D.versionA)),{workspace:f})
 await p.reload({waitUntil:'domcontentloaded'});await pause(300);await snap('reloaded');check('Browser Save distinct after restore',await cm()===baseline,{actual:await cm(),baseline});let repeat=await bundle('after-reload');check('Reload preserves versions',same(repeat.data.versions,f.versions))
 await chooser(exportFile.file);await L(cancel).waitFor();await snap('replace-prompt');await click(cancel);await pause(160);await protectedState(repeat.data,'cancelled')
 await chooser(invalid);await pause(250);await snap('invalid');if(await L('dialog[open] button:visible').count())await click('dialog[open] button:visible');await pause(170);await protectedState(repeat.data,'invalid-unchanged')
 linked.push({id,link,baseline,versions:f.versions})
 }catch(e){failures++;log('stopped',{message:String(e),where:e.stack.split('\n').slice(0,7)});console.log(id,'DESKTOP',String(e).slice(0,380));await snap('stopped').catch(()=>{})}
 await p.close();if(!sameOrigin)await sender.close()
 if(exportFile)for(const w of [390,320]){
 const c=await ctx(w,w===390?640:480);await newPage(c,w,false)
 try{
 await go(link);await chooser(exportFile.file);await L(accept).waitFor();await snap('confirm');await click(accept);await snap('received-first');check('Received first',await cm()===D.draft);await pause(240)
 await close();await first();await close()
 const t=L('.CodeMirror-code pre');await click(t);await p.keyboard.press('Control+End');await p.keyboard.insertText(D.phoneAppend);await pause(240);const draft=await cm();await snap('first-input');check('First phone body input',draft===D.draft+D.phoneAppend,{draft})
 await save(D.phoneName,'phone');await downloadBoth('phone');const returned=await bundle('returned');check('Round trip preserves both IDs and phone continuation',same(returned.data.versions.slice(0,2),exportFile.data.versions)&&returned.data.draft===D.draft+D.phoneAppend&&returned.data.versions[2]?.name===D.phoneName&&returned.data.versions[2]?.text===D.draft+D.phoneAppend)
 await c.close()
 const receiver=await ctx(1440,900);await newPage(receiver,w+'-back',false);await go(link);await chooser(returned.file);await L(accept).waitFor();await click(accept);await snap('received-first');await pause(220);await close();await protectedState(returned.data,'returned-to-desktop');await receiver.close()
 }catch(e){failures++;log('stopped',{message:String(e),where:e.stack.split('\n').slice(0,8)});console.log(id,w,'PHONE',String(e).slice(0,380));await snap('stopped').catch(()=>{});await p.context().close();await c.close()}
 }
 console.log(id,'done',results.filter(x=>x.id===id).map(r=>[r.w,r.checks.length,r.checks.filter(v=>!v.ok).length]))
}
if(sameOrigin)for(const item of linked){
 id=item.id; await newPage(shared,'revisit',true)
 try{await go(item.link);await snap('browser-save-revisit');const f=await bundle('from-same-origin');check('Other runs leave Browser Save + version list intact',same(f.data,{draft:item.baseline,versions:item.versions}),{keys:await p.evaluate(()=>Object.keys(localStorage)),workspace:f.data})}catch(e){failures++;log('stopped',{message:String(e)})}await p.close()
}
await shared.close();await b.close();write();console.log('stops',failures,'checks',results.flatMap(r=>r.checks).length,'failed',results.flatMap(r=>r.checks).filter(v=>!v.ok).length)
