const {main,aliases,aria,shot,fs,write,file,settings,ready,read}=require('./common.cjs')
const {role,act,btn,field,edit,set,report,choose,mobile,navigate}=require('./actions.cjs')
const {download,importFile,record,dialogs,fail}=require('./io.cjs')
const {pathToFileURL}=require('url')
const {execFileSync}=require('child_process')
main(async({open,browser})=>{for(let a of aliases.filter(a=>!process.argv[2]||process.argv.slice(2).includes(a))){
 let p=await open(a),o={},phase='open'
 try {
  dialogs(p,a)
  await importFile(p,a,'project.json')
  await record(p,a,'spare-print-desk')
  for(let side of ['spare']){
   phase=side
   await act(p,btn(p,side==='front'?'Front':'Spare'))
   let before=await p.locator('#output svg').count()
   await act(p,btn(p,'Print'),true)
   let s=p.locator('#output svg')
   o[side]={before,after:await s.count(),textAfterButton:await s.count()?await s.textContent():null}
   await p.pdf({path:file(a,side+'-only.pdf'),printBackground:true,preferCSSPageSize:true,scale:1,displayHeaderFooter:false})
   for(let [cmd,args,ext] of [['pdfinfo',[],'info'],['pdftotext',['-layout'],'text']]){
    fs.writeFileSync(file(a,side+'-only-pdf-'+ext+'.txt'),execFileSync(cmd,[...args,file(a,side+'-only.pdf'),...(cmd==='pdftotext'?['-']:[])]))
   }
   execFileSync('pdftoppm',['-png','-r','127','-singlefile',file(a,side+'-only.pdf'),file(a,side+'-only-pdf')])
  }
  for(let side of []){
   phase='independent-'+side
   let c=await browser.newContext({viewport:{width:820,height:1140}})
   let q=await c.newPage()
   await q.goto(pathToFileURL(file(a,side+'.svg')).href)
   await shot(q,a,side+'-svg')
   o[side+'SVG']=await q.evaluate(()=>{
    let svg=document.documentElement
    return {tag:svg.localName,width:svg.getAttribute('width'),height:svg.getAttribute('height'),viewBox:svg.getAttribute('viewBox'),box:svg.getBoundingClientRect().toJSON(),text:[...svg.querySelectorAll('text')].map(el=>el.textContent),geometry:[...svg.children].map(el=>({transform:el.getAttribute('transform'),rect:el.querySelector('rect')?.getBoundingClientRect().toJSON()}))}
   })
   await c.close()
  }
  console.log(a,'spare',o.spare)
 }catch(e){await fail(p,a,'print-'+phase,e)}
 finally{write(file(a,'spare-isolated.json'),o);await p.context().close()}
}})
