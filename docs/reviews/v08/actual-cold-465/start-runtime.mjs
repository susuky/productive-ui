import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
export async function run(s){
 const ports=[];
 for(let p=30320;p<=30339;p++){const server=s.net.createServer();await new Promise((res,rej)=>{server.once('error',rej);server.listen(p,'127.0.0.1',res);});await new Promise(r=>server.close(r));ports.push(p);}
 const x='/tmp/.X11-unix/X465';let exists=false;try{await s.fs.access(x);exists=true;}catch{}if(exists)throw Error('X465 already exists');
 const disk=(await s.execFile('df',['-P',s.root])).stdout;const percent=Number(disk.trim().split('\n').at(-1).split(/\s+/)[4].replace('%',''));if(percent>=80)throw Error('Disk threshold reached');
 const preflight={portsCheckedFree:ports,displaySocketAbsent:!exists,diskPercent:percent};await s.fs.writeFile(s.path.join(s.base,'preflight.json'),JSON.stringify(preflight,null,2));s.out(preflight);
 s.display=':465';s.child('xvfb','Xvfb',[s.display,'-screen','0','1600x1100x24','-nolisten','tcp']);
 for(let i=0;i<50;i++){try{await s.fs.access(x);break;}catch{await new Promise(r=>setTimeout(r,100));}}
 s.apps={};
 for(const [name,port]of [['source',30320],['recipient',30321]]){
 const state=s.path.join(s.private,name);await s.fs.mkdir(state,{recursive:true,mode:0o700});const log=await s.fs.open(s.path.join(state,'launcher.log'),'a');
 const p=s.child('atlas-'+name,'python3',['.artifacts/actual-refinement-447/handoff/launch-atlas.py','--dist','.artifacts/atlas-design-463/b/dist','--state',state,'--port',String(port),'--backend-root','.artifacts/atlas-design-463/b/source'],{env:{...process.env,NODE_BINARY:'/home/nvidia/.nvm/versions/node/v24.22.1/bin/node'},stdio:['ignore',log.fd,log.fd]});
 s.apps[name]={state,origin:'http://127.0.0.1:'+port,pid:p.pid};
 let ready=false;for(let i=0;i<100;i++){try{const r=await fetch(s.apps[name].origin);if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,150));}if(!ready)throw Error(name+' runtime not ready');
 }
 s.browser=await chromium.launch({headless:false,executablePath:'/usr/bin/google-chrome',env:{...process.env,DISPLAY:s.display},args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1000']});
 s.context=await s.browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});s.page=await s.context.newPage();s.page.setDefaultTimeout(10000);await s.page.goto(s.apps.source.origin);await s.page.waitForLoadState('networkidle');
 await s.page.screenshot({path:s.path.join(s.base,'screens/01-empty-source.png')});s.out({url:s.page.url(),body:await s.page.locator('body').innerText()});
 await s.record({step:'start',candidate:'B',sourcePort:30320,recipientPort:30321,emptySource:true});
}
