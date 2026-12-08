export async function transfer(g){
 g.ownedChrome=()=>g.fs.readdirSync('/proc').filter(x=>/^\d+$/.test(x)).flatMap(pid=>{try{const cmd=g.fs.readFileSync('/proc/'+pid+'/cmdline','utf8');return cmd.includes('chrome')&&cmd.includes(g.art)?[{pid:Number(pid),command:cmd.replaceAll('\u0000',' ')}]:[]}catch{return []}});
 const launch=g.startChrome;
 g.startChrome=async(...args)=>{const live=g.ownedChrome();g.record('all-owned-chrome-before-start',{live,previousChromeExits:g.children.filter(x=>x.label.endsWith('-chrome')).map(x=>({label:x.label,pid:x.cp.pid,exitCode:x.cp.exitCode,signalCode:x.cp.signalCode}))});if(live.length)throw Error('Owned Chrome remains before next profile');return launch(...args)};
 await g.startServer('cue');await g.startChrome('cue-fresh-a');await g.page.goto(g.url('cue'));
 g.save('cue-first-blank-proof',{localStorage:await g.page.evaluate(()=>localStorage.length),shows:await g.page.locator('.show-item').count()});
 await g.cueFlow.importCue(g,g.cueCold.row.copy);
 const restored=await g.cueFlow.exportCue(g,'cue-first-restored-native'),first=g.cueFlow.compare(g.cueCold.state,restored.state);
 g.save('cue-first-restore-comparison',first);g.cueFlow.check(g,'first genuinely empty profile restores all values',first.equal);
 g.cueFreshShow=await g.cueFlow.createShow(g,g.cueInputs.fresh,{draft:true,label:'cue-fresh-new-show'});
 const tasks=[];
 for(let i=0;i<g.cueInputs.fresh.tasks.length;i++)tasks.push(await g.cueFlow.createTask(g,g.cueInputs.fresh.tasks[i],{draft:i===0,label:'cue-fresh-task'+i}));
 await g.page.locator('#task-filter').selectOption('all');await g.cueFlow.completeKeyboard(g,tasks[0].id,'cue-fresh-complete-keyboard');
 await g.page.setViewportSize({width:320,height:568});await g.tap('[data-toggle="'+tasks[1].id+'"]');await g.snap('cue-fresh-new-complete-work');
 g.cueFinal=await g.cueFlow.exportCue(g,'cue-final-native');g.cueFlow.check(g,'new complete show and both tasks survive final export',g.cueFinal.state.shows.find(s=>s.id===g.cueFreshShow.id).tasks.every(t=>t.done));
 await g.closeChrome();await g.startChrome('cue-fresh-b');await g.page.goto(g.url('cue'));
 g.save('cue-second-blank-proof',{localStorage:await g.page.evaluate(()=>localStorage.length),shows:await g.page.locator('.show-item').count()});
 for(const [w,h] of [[1440,1000],[390,844],[320,568]]){await g.page.setViewportSize({width:w,height:h});await g.page.reload();await g.snap('cue-after-empty-final-'+w)}
 for(const mode of ['font200','root-spacing200']){
  await g.page.reload();const fonts=await g.page.evaluate(g.textTools.enlargeText,{factor:2,includeRoot:mode==='root-spacing200'});
  if(mode==='root-spacing200')await g.page.evaluate(()=>{const s=new CSSStyleSheet();s.replaceSync('body * {line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p {margin-block-end:2em!important}');document.adoptedStyleSheets=[...document.adoptedStyleSheets,s]});
  g.save('cue-after-empty-'+mode+'-fonts',{fonts,observed:await g.page.evaluate(g.textTools.observeEnlargedText,'empty')});await g.snap('cue-after-empty-final-320-'+mode)
 }
 await g.page.setViewportSize({width:1440,height:1000});await g.page.reload();await g.cueFlow.importCue(g,g.cueFinal.row.copy);
 await g.page.locator('[data-show="show-1"]').click();await g.page.locator('[data-edit-task="t5"]').click();
 const draft=await g.page.locator('[name="notes"]').inputValue();g.cueFlow.check(g,'second restore opens complete original pending draft',draft===g.cueOriginal.drafts['show-1:t5'].data.notes);
 await g.snap('cue-final-original-draft-opened');await g.page.keyboard.press('Escape');await g.page.locator('[data-show="'+g.cueFreshShow.id+'"]').click();
 g.cueFinalRead=await g.cueFlow.exportCue(g,'cue-final-second-native');
 const second=g.cueFlow.compare(g.cueFinal.state,g.cueFinalRead.state);
 g.save('cue-second-restore-comparison',second);g.cueFlow.check(g,'second genuinely empty profile reexports all values exactly',second.equal);
 const original=await g.cueFlow.originalPreserved(g,g.cueOriginal,g.cueFinalRead.state,'cue-original-preserved-final');
 await g.snap('cue-final-second-restore');await g.closeChrome();await g.stopServer();
 g.save('cue-cleanup-before-shoe',{chrome:g.ownedChrome(),serverListening:await g.port(g.serverPort),cdpListening:await g.port(g.cdpPort),children:g.children.map(x=>({label:x.label,pid:x.cp.pid,exitCode:x.cp.exitCode,signalCode:x.cp.signalCode}))});
 return {first,second,original,shows:g.cueFinalRead.state.shows.length,tasks:g.cueFinalRead.state.shows.reduce((n,s)=>n+s.tasks.length,0),finalBytes:g.cueFinalRead.row.bytes};
}
