const {main,fresh,aliases,V,write,json,fs,D,F,path}=require('./base.cjs');
const {panel,load,inspect,compare}=require('./matched.cjs');
const {resume,format}=require('./resume.cjs');
main(async()=>{
 await resume("X12",0,"corrections/download");
 for(let a of aliases){
 const s=await fresh(a,V[0],'explore/controls-'+a),{p}=s;
 try{
 await s.choose(s.btn('Open from Disk'),'../../original/announcement.md');
 await s.act(s.btn('Browser Save'));await s.wait(300);
 let r=await inspect(s,'browser-save'); console.log(a,'save',r.split('\n').filter(t=>/OK|Cancel|saved|confirm|save |overwrite|status/i.test(t)).slice(-6).join(' '));
 if(await s.btn("OK").isVisible())await s.act(s.btn('OK'));
 await s.act(s.btn(/Share|Generate Shareable/));let sr=await inspect(s,'share');console.log(a,'share',sr.split('\n').filter(t=>/link|url|textbox|confirm|OK|Cancel|status|alert/i.test(t)).slice(-7).join(' ').slice(0,490))
 }catch(e){console.log(a,e.message.slice(0,180));await inspect(s,'halt')}
 await s.close()
 }
})