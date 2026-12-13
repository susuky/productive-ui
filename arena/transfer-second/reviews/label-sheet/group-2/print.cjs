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
  await record(p,a,'print-desk')
  for(let side of ['front','spare']){
   phase=side
   await act(p,btn(p,side==='front'?'Front':'Spare'))
   let before=await p.locator('#output svg').count()
   await act(p,btn(p,'Print'),true)
   let s=p.locator('#output svg')
   o[side]={before,after:await s.count(),textAfterButton:await s.count()?await s.textContent():null}
   await p.pdf({path:file(a,side+'.pdf'),printBackground:true,preferCSSPageSize:true,scale:1,displayHeaderFooter:false})
   for(let [cmd,args,ext] of [['pdfinfo',[],'info'],['pdftotext',['-layout'],'text']]){
    fs.writeFileSync(file(a,side+'-pdf-'+ext+'.txt'),execFileSync(cmd,[...args,file(a,side+'.pdf'),...(cmd==='pdftotext'?['-']:[])]))
   }
   execFileSync('pdftoppm',['-png','-r','127','-singlefile',file(a,side+'.pdf'),file(a,side+'-pdf')])
  }
  for(let side of ['front','spare','rotation','work-front','work-spare']){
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
  console.log(a,'print',o.front,o.spare,'SVG',o.frontSVG.tag,o.frontSVG.width,o.frontSVG.height)
 }catch(e){await fail(p,a,'print-'+phase,e)}
 finally{write(file(a,'print-results.json'),o);await p.context().close()}
}})
