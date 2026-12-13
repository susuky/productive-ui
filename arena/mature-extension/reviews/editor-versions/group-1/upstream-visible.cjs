const {run,order,path,base,write,fs,out,data,fixture,wait,read,sizes}=require('./common.cjs'),{hit,file}=require('./controls.cjs'),{ann,transfer,select,has}=require('./stages.cjs'),{attempt,observe,type,baseline,record,reload}=require('./core.cjs'),{download}=require('./operate.cjs'),{native}=require('./touchflow.cjs')
const upstream='original/app'
async function originalOpen(c){
 if(c.alias!==upstream)return file(c,'Open from Disk',ann)
 let fc=c.p.waitForEvent('filechooser');await hit(c,c.p.locator('#openbutton'),{mouse:true});await (await fc).setFiles(ann);await wait(200)
}
async function action(c,id,label){
 await hit(c,c.alias===upstream?c.p.locator('#'+id+':visible'):label,{mouse:c.alias===upstream})
}
async function dl(c,t,s){
 if(c.alias!==upstream)return native(c,t,s)
 await action(c,'savebutton','Download');await c.snap(s+'-menu',130)
 return download(c,c.p.locator('#saveas-'+t.toLowerCase()),s,{mouse:true})
}
async function main(c,fresh){
 let p=c.p,a=c.alias,src=read('original/announcement.md')
 await originalOpen(c);await c.snap('opened');let opened=await observe(c,'opened')
 await p.mouse.click(175,128);await p.keyboard.press('Control+Home');await p.keyboard.press('End');await p.keyboard.press('Control+Shift+ArrowLeft');await p.keyboard.press('Control+b');await wait(230)
 await observe(c,'bold');await p.keyboard.press('Control+z');await wait(180);await observe(c,'undo-bold')
 await p.keyboard.press('Control+End');await p.keyboard.insertText('\n- Visit');await p.keyboard.press('Enter');await wait(140)
 await observe(c,'list-continued')
 await p.keyboard.press('Control+a');await p.keyboard.insertText(src);await wait(180);await observe(c,'original-retyped')
 for(let [id,label,s] of [['readbutton','Reading Mode','reading'],['nightbutton','Night Mode','night'],['spellbutton','Spell Check','spell']]){
 await action(c,id,label);await c.snap(s);await observe(c,s)
 await action(c,id,label);await wait(160);await observe(c,s+'-returned')
 }
 let md=await dl(c,'Markdown','original-md'),html=await dl(c,'HTML','original-html')
 await action(c,'sharebutton','Generate Shareable Link')
 await wait(270)
 const url=p.url()
 c.log('local share URL',{url})
 let r=await fresh(a,0,'share-reopen',url)
 try{
 await r.snap('first');let rs=await observe(r,'shared')
 let raw=await dl(r,'Markdown','shared-md')
 console.log(a,'open,md,html,share,url md',opened.editor===src,md.text===src,html.text===opened.preview,rs.editor===src,raw.text===src)
 }finally{await r.ctx.close()}
 await p.mouse.click(135,115);await p.keyboard.press('Control+s');await wait(570)
 await c.snap('shortcut-save');await observe(c,'shortcut-save')
 if(await has(c,/^OK$/i))await c.loc('button',/^OK$/i).first().click()
 await wait(560)
 await p.mouse.click(145,115);await p.keyboard.press('Control+End');await p.keyboard.insertText(data.phoneAppend);await wait(250)
 await observe(c,'append');await p.keyboard.press('Control+Shift+s');await c.snap('shortcut-download');await p.keyboard.press('Escape');await wait(200)
 await action(c,'browsersavebutton','Browser Save');await c.snap('overwrite',540);await observe(c,'overwrite')
 if(await has(c,'Cancel'))await c.loc('button','Cancel').click()
 await wait(510);await observe(c,'cancel-overwrite')
 if(a!==upstream){
 await action(c,'sharebutton','Generate Shareable Link');await wait(190)
 let nextUrl=p.url();c.log('updated local share URL',{url:nextUrl})
 let z=await fresh(a,0,'share-unicode',nextUrl)
 try{await z.snap('first');let u=await observe(z,'shared-unicode');let f=await dl(z,'Markdown','shared-unicode-md')
 console.log(a,'unicode',f.text===src+data.phoneAppend,u.editor===src+data.phoneAppend)
 }finally{await z.ctx.close()}
 }
}
async function limit(c,i){
 const session=await c.ctx.newCDPSession(c.p)
 await session.send('Emulation.setDeviceMetricsOverride',{width:c.width,height:c.height,mobile:false,deviceScaleFactor:1})
 await wait(130);await originalOpen(c)
 for(let mode of ['edit','reading']){
 if(mode==='reading')await action(c,'readbutton','Reading Mode')
 await action(c,'savebutton','Download')
 await c.snap(mode+'-menu')
 let picks=await c.p.evaluate(()=>['saveas-markdown','saveas-html'].map(id=>{let e=document.getElementById(id),r=e.getBoundingClientRect(),el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id,hit:e===el||e.contains(el),target:el.tagName,insideEditor:!!el.closest('#in')}}))
 c.log('upstream menu',{mode,picks})
 await c.p.keyboard.press('Escape');await wait(100)
 }
 await session.detach()
}
if(require.main===module)run(async fresh=>{
 let prefix=process.argv[2]||'routes'
 for(let a of process.argv.length>3?process.argv.slice(3):[upstream,...order]){
 let c=await fresh(a,0,prefix)
 await attempt(c,cur=>main(cur,fresh))
 }
 if(prefix==='rerun-with-phones')for(let i=1;i<sizes.length;i++)await attempt(await fresh(upstream,i,'original-narrow'),cur=>limit(cur,i))
})
module.exports={originalOpen,action,dl,main}
