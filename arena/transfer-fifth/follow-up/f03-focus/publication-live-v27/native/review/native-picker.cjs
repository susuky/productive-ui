const cp=require('child_process'),fs=require('fs'),path=require('path');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const title=kind=>kind==='read'?'^Select a file this site can read$':'^Warning: this site can see edits you make$';
function windowId(kind){const r=cp.spawnSync('xdotool',['search','--onlyvisible','--name',title(kind)],{encoding:'utf8'});return r.status===0?r.stdout.trim().split('\n')[0]:null}
async function waitFor(fn,label){let start=Date.now();while(Date.now()-start<9000){const v=fn();if(v)return v;await delay(70)}throw Error('Timed out: '+label)}
function key(...args){cp.execFileSync('xdotool',args)}
async function choose(kind,file,dir,events){
 const id=await waitFor(()=>windowId(kind),'native '+kind+' picker');
 events.push({kind:'native-picker',operation:kind,file,window:id,at:new Date().toISOString()});
 const shot=path.resolve(dir,'native-'+kind+(file?'':'-cancel')+'.png');
 if(!fs.existsSync(shot))cp.execFileSync('/usr/bin/python3',['-c',"from PIL import ImageGrab; import os,sys; ImageGrab.grab(xdisplay=os.environ['DISPLAY']).save(sys.argv[1])",shot]);
 key('windowfocus','--sync',id);
 if(file){if(kind==='read')key('key','ctrl+l');else key('key','ctrl+a');key('type','--clearmodifiers','--delay','1',path.resolve(file));key('key','Return')}
 else key('key','Escape');
 await waitFor(()=>!windowId(kind),'native picker close');
}
async function written(file,previous){await waitFor(()=>fs.existsSync(file)&&fs.statSync(file).size>0&&(!previous||fs.statSync(file).mtimeMs!==previous),'native saved file '+file)}
module.exports={choose,written};
