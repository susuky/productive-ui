import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
const require=createRequire('/home/nvidia/ping/kanso/package.json');
const {chromium}=require('playwright');
const root='/home/nvidia/ping/productive-ui', evidence=path.join(root,'evidence/v08/kanso-refinement-36'), privateRoot=path.join(root,'.artifacts/kanso-refinement-36');
const context=await chromium.launchPersistentContext(path.join(privateRoot,process.argv[2]||'browser-profile'),{headless:true,viewport:{width:1440,height:900},acceptDownloads:true});
const page=context.pages()[0] || await context.newPage();
page.setDefaultTimeout(12000);
const downloads=[],events=[];
let downloadNumber=fs.readdirSync(evidence).filter(name=>/^native-download-\d+\./.test(name)).length;
const log=(line)=>fs.appendFileSync(path.join(evidence,'browser-output.jsonl'),line+'\n');
const originalLog=console.log;console.log=(line)=>{log(line);originalLog(line);};
context.on('page',p=>p.on('download',capture));
page.on('download',capture);
function capture(d){const index=++downloadNumber;const dest=path.join(evidence,'native-download-'+String(index).padStart(3,'0')+path.extname(d.suggestedFilename()));const item={index,suggestedFilename:d.suggestedFilename(),path:dest};downloads.push(item);events.push(d.saveAs(dest).then(()=>{item.bytes=fs.statSync(dest).size;console.log(JSON.stringify({event:'download',...item}))}).catch(e=>{item.error=String(e);console.log(JSON.stringify({event:'download-failure',...item}))}));}
page.on('pageerror',e=>console.log(JSON.stringify({event:'pageerror',message:String(e)})));
let commandNumber=fs.existsSync(path.join(evidence,'browser-command-log.jsonl'))?fs.readFileSync(path.join(evidence,'browser-command-log.jsonl'),'utf8').trim().split('\n').length:0;
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
console.log(JSON.stringify({event:'browser-ready'}));
for await(const line of rl){if(!line.trim())continue;let cmd;try{cmd=JSON.parse(line);commandNumber++;fs.appendFileSync(path.join(evidence,'browser-command-log.jsonl'),JSON.stringify({number:commandNumber,...cmd})+'\n');const run=new AsyncFunction('page','context','fs','path','root','evidence','privateRoot','downloads',cmd.code);const result=await run(page,context,fs,path,root,evidence,privateRoot,downloads);console.log(JSON.stringify({id:cmd.id,ok:true,result:result??null}));}catch(e){const failure={id:cmd?.id,number:commandNumber,ok:false,error:String(e),stack:e.stack};fs.writeFileSync(path.join(evidence,'kanso-failure-'+String(commandNumber).padStart(3,'0')+'.json'),JSON.stringify(failure,null,2));try{await page.screenshot({path:path.join(evidence,'kanso-failure-'+String(commandNumber).padStart(3,'0')+'.png')})}catch{}console.log(JSON.stringify(failure));}}
await Promise.allSettled(events);await context.close();console.log(JSON.stringify({event:'browser-closed',downloadCount:downloads.length}));
