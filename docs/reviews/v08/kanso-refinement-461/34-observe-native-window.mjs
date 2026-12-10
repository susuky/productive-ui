export default async function(s){
 const p=s.candidatePage;s.page=p;await s.delay(350);
 const commands=[];for(const args of [['getwindowfocus'],['search','--onlyvisible','--class','google-chrome'],['search','--onlyvisible','--name','Kanso461Zoom'],['getwindowfocus','getwindowname']]){
  const r=s.spawnSync('xdotool',args,{env:{...process.env,DISPLAY:':461'},encoding:'utf8'});commands.push({args,status:r.status,error:r.error?{code:r.error.code,message:r.error.message}:null,stdout:r.stdout,stderr:r.stderr});
 }
 const title=await p.title();await s.record('34-native-window-observation.json',{commands,title});return{commands,title};
}