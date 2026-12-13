const {main,fresh,aliases,V,write}=require('./base.cjs');
main(async()=>{for(let a of aliases){
 for(let [i,idx] of [[0,0],[1,4]]){
 let dir='explore/'+a+'-'+idx,s=await fresh(a,V[idx],dir),{p}=s;
 try {
  if(i)console.log(a,'phone',JSON.stringify(await s.buttons()))
  if(!i)await s.choose(s.btn('Open from Disk'),'../../original/announcement.md');
  await s.act(s.btn('Versions'));
  await s.shot('open-versions');
  const r=await s.roles();write(dir+'/roles.txt',r);
  if(!i)console.log(a,r.split('\n').filter(t=>/button|textbox|import|transfer|version|dialog|heading/.test(t)).slice(-24).join('\n'))
 }catch(e){console.log(a,idx,e.message);await s.shot('failure')}
 await s.close()
 }
}})
