const{make,write,fs,path}=require('./base.cjs');
const{pathToFileURL}=require('url');
async function svgView(b,file){
 const c=await b.newContext({viewport:{width:850,height:1170},deviceScaleFactor:1});try{
 const p=await c.newPage();await p.goto(pathToFileURL(path.resolve(file+'.svg')).href,{waitUntil:'load',timeout:4800});await p.evaluate(()=>document.fonts.ready);
 const res=await p.evaluate(()=>{const node=document.documentElement;return {contentType:document.contentType,width:node.getAttribute('width'),height:node.getAttribute('height'),viewBox:node.getAttribute('viewBox'),items:[...node.children].map(g=>({matrix:g.getAttribute('transform'),text:[...g.querySelectorAll('text')].map(t=>t.textContent),width:g.querySelector('rect')?.getAttribute('width')}))}});
 write(file+'-standalone.json',res);await p.waitForTimeout(180);
 const cd=await c.newCDPSession(p);const shot=await cd.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(file+'-standalone.png',Buffer.from(shot.data,'base64'));await cd.detach()
 }finally{await c.close()}
}
if(require.main===module)make(async(_,b)=>{for(const f of process.argv.slice(2))await svgView(b,f)});
module.exports=svgView;
