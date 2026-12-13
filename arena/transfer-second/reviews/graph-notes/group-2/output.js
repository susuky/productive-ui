Object.assign(globalThis,{
 cleanTab:async(s,address,k)=>{let tmp=await browser.newContext({viewport:{width:1440,height:900}}),p=await tmp.newPage();p.setDefaultTimeout(4000);try{await p.goto(address);await stable(p,800);await rec({...s,p},k,true);let r=await p.evaluate(()=>({png:[...document.images].map(i=>[i.naturalWidth,i.naturalHeight]),nodes:[...document.querySelectorAll('g.node')].map(g=>[g.querySelector('title')?.textContent,g.querySelector('text')?.textContent]),edges:[...document.querySelectorAll('g.edge')].map(g=>g.querySelector('title')?.textContent),body:document.body?.innerText.slice(0,270)}));put(folder(s)+'/'+k+'.json',r);log(s.q,k,r.png,r.nodes.length,r.edges.length);return r}finally{await tmp.close()}},
 setOpt:async(s,name,val)=>{let cb=s.p.getByRole('combobox',{name,exact:true});let opts=await cb.locator('option').allTextContents(),idx=opts.findIndex(o=>o.trim()===val);if(idx<0)throw new Error('unsupported '+val);await cb.focus();await s.p.keyboard.press('Home');for(let i=0;i<idx;i++)await s.p.keyboard.press('ArrowDown');await s.p.keyboard.press('Enter');await stable(s.p,850);if(await cb.inputValue()!==val)throw new Error('keyboard did not select '+val)},
 sourceDownload:async s=>{
 let dir=folder(s);if(['Q11','Q28'].includes(s.q))await down(s,btn(s,/^Download DOT/),dir+'/source.dot')
 await share(s,'share-test');let link=s.p.getByRole('textbox',{name:/Share (URL|link)/}),fullURL=await link.inputValue();put(dir+'/full-link.txt',fullURL)
 if(['Q11','Q28'].includes(s.q))await s.p.getByRole('radio',{name:/DOT only|Graph only/}).press('Space')
 else await act(s,btn(s,'DOT only'))
 await delay(280);let graphURL=await link.inputValue();put(dir+'/dot-link.txt',graphURL);await rec(s,'share-dot',true)
 if(s.q==='Q26')await down(s,btn(s,/Download DOT/),dir+'/source.dot')
 await closeShare(s)
 await cleanTab(s,fullURL,'full-shared');await cleanTab(s,graphURL,'dot-shared')
 },
 output:async(s,type)=>{
 let stem=folder(s)+'/graphviz.'+type
 if(await s.p.getByRole('combobox',{name:'Format'}).inputValue()!==type)await setOpt(s,'Format',type)
 await down(s,s.p.getByRole('link',{name:/Download/}),stem)
 if(['svg','png'].includes(type))await cleanTab(s,url+'/review/group-2/'+stem,'independent-'+type)
 },
 desktopEach:async(k,fn)=>{for(let a of qs){let s=all[a+'desktop'];await runOne(s,k,fn)}}
})
await desktopEach('source-download',sourceDownload)
for(let typ of ['svg','png','json','xdot','plain','ps'])await desktopEach(typ,s=>output(s,typ))
await desktopEach('reset-svg',s=>setOpt(s,'Format','svg'))
