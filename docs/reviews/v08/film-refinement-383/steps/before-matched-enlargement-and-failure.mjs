
for(const f of ['app.js','workspace.js','handoff.js','sw.js']){const r=cp.spawnSync('node',['--check',P+'/final-source/'+f],{encoding:'utf8'});fs.appendFileSync(E+'/syntax-check.log',f+' exit '+r.status+'\n'+r.stdout+r.stderr);if(r.status!==0)throw Error('Syntax check '+f)}
await eval('(async()=>{'+fs.readFileSync(base+'/docs/reviews/v08/film-cold-375/steps/complete-text-measurement-method.mjs','utf8')+'})()');
g.initialBefore=await g.exportOld('before-initial-complete-native');
for(const width of [1440,390,320]){
 await g.page.setViewportSize({width,height:1000});await g.page.reload();await g.page.waitForTimeout(550);const b=await g.measure('before-'+width+'-normal');await g.page.screenshot({path:E+'/before-'+width+'-normal.jpg',quality:86,fullPage:true});
 for(const mode of ['root','body']){await g.textScale(mode,b);await g.page.screenshot({path:E+'/before-'+width+'-'+mode+'200.jpg',quality:86,fullPage:true});await g.measure('before-'+width+'-'+mode+'200');await g.page.reload();await g.page.waitForTimeout(350)}
}
await g.page.setViewportSize({width:1440,height:1000});await g.page.reload();await g.page.waitForTimeout(500);await g.page.locator('.history summary').click();await g.page.screenshot({path:E+'/before-original-undo-history.jpg',quality:88,fullPage:true});fs.writeFileSync(E+'/before-original-undo-history.txt',await g.page.locator('.history').innerText());
await g.page.getByRole('button',{name:'完成收件 → 沖片',exact:true}).click();fs.writeFileSync(E+'/before-scan-only-wrong-flow.txt',await g.page.locator('body').innerText());await g.page.screenshot({path:E+'/before-scan-only-wrong-flow.jpg',quality:88,fullPage:true});
await g.page.getByRole('button',{name:'工作室資料',exact:true}).click();await g.page.getByRole('button',{name:'復原上一個操作',exact:true}).click();await g.page.getByRole('button',{name:'關閉',exact:true}).click();
await g.ctx.tracing.stop({path:E+'/before-complete-trace.zip'});await g.ctx.close();g.beforeClosed=true;
await new Promise(resolve=>{g.server.once('exit',resolve);g.server.kill('SIGTERM')});
console.log('BEFORE_COMPLETE',JSON.stringify(g.owned));
