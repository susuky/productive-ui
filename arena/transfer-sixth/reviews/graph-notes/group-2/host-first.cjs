const {fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}=require('./base.cjs'),{flow}=require('./flow.cjs')
async function host(b,a,output){
 let orig=a=='original/product',dir=output+'/'+(orig?'original':a),log={...logInit(),steps:[],source:a,started:new Date().toISOString()}
 fs.mkdirSync(dir,{recursive:true})
 let x=await flow(b,a,sizes[0],dir,log),{p,l,ctx,act,wait,trace,shotLog,choose}=x
 const key=async(k)=>{trace(['key',k]);await p.keyboard.press(k);await wait(120)}
 const lines=async()=>l('.ace_text-layer').first().innerText(), text=async s=>{trace(['insertText',s]);await p.keyboard.insertText(s);await wait(150)}
 const capture=async n=>{await x.shot(n);trace([n,await lines(),await p.evaluate(()=>({active:document.activeElement?.outerHTML.slice(0,130),cursor:document.querySelector('.ace_cursor')?.style.cssText,selected:[...document.querySelectorAll('.ace_selection')].map(n=>n.style.cssText)}))])}
 try{
 log.viewport=await x.vp();await shotLog('default')
 if(!orig){await x.example();await x.view('split')}
 await capture('before');await act('#editor .ace_content',{position:{x:40,y:11}});await key('Control+End');await text('  // note-34');await capture('edit');await key('Control+z');await capture('undo');await key('Control+Shift+z');await capture('redo')
 await key('Control+z');await key('Control+f');if(await l('.ace_search_field').first().isVisible()){await text('cluster_1');await key('Enter');log.search=await l('.ace_search_field').first().inputValue();await capture('find');await key('Escape')}else {log.search='no search box';await capture('find')}
 if(orig)await key('Control+,');else await act('#settings')
 await wait(300);log.options=await p.evaluate(()=>[...document.querySelectorAll('#ace_settingsmenu select')].map(n=>[n.name,n.id,n.className,n.value,[...n.options].filter(o=>/vim|emacs/i.test(o.text)).map(o=>[o.text,o.value])]))
 await capture('settings');let sel=l('#ace_settingsmenu select').filter({has:p.locator('option').filter({hasText:/^vim$/i})})
 if(await sel.count()==1){
   let val=await sel.locator('option').filter({hasText:/^vim$/i}).getAttribute('value');trace(['choose keyboard mode',val]);await sel.selectOption(val)
   await wait(300);await sel.scrollIntoViewIfNeeded();log.selected=await sel.inputValue();await capture('keyboard-mode');await key('Escape')
   if(await l('#ace_settingsmenu').isVisible())await act('#editor .ace_content',{position:{x:35,y:12}})
   await act('#editor .ace_content',{position:{x:48,y:12}});await key('Escape');await key('g');await key('g');await key('0');await key('i');await text('// vim test ');await key('Escape');await capture('vim-edit');await key('u');await capture('vim-undo')
 }
 console.log(a,log.search,log.options.filter(v=>v[4].length),log.selected,log.errors,log.missing)
 if(orig){await ctx.close();x=await flow(b,a,sizes[0],dir,log);let {p,l,act,wait,trace,shotLog,choose}=x
 await x.input(dot);await wait(1700);await choose('#engine select','neato');await wait(480);await act('#share');await wait(570);log.shareURL=await l('#shareurl').inputValue();await shotLog('original-fallback');console.log('blocked:',log.blocked.length,log.shareURL.slice(0,90))
 for(let fmt of ['svg','png','json','xdot','plain','ps']){
  await choose('#format select',fmt);await wait(430)
  let d=await l('#download').evaluate(el=>({visible:!!el.offsetWidth,name:el.download,href:el.href.slice(0,60),text:el.textContent}));trace(['format',fmt,d]);if(d.visible)await x.dl('#download','output-'+fmt).catch(e=>trace(['unavailable',e.message]));await x.shot('format-'+fmt)
 }
 await x.ctx.close()
 x=await flow(b,a,sizes[0],dir,log,log.shareURL);await x.shotLog('original-link');await x.dl('#download','link')
 }
 }catch(e){log.driver=e.stack;console.log(a,e.stack.slice(0,650));await x.shot('error').catch(()=>{})}
 finally{await x.ctx.close();save(dir+'/trace.json',log)}
}
;(async()=>{let b=await launch();for(let a of process.argv.slice(3))await host(b,a,process.argv[2]);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
