import fs from 'node:fs';import cp from 'node:child_process';
import {excalidrawKeyboard} from '/home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/source/scripts/excalidraw-keyboard.mjs';
import {excalidrawHistory} from '/home/nvidia/ping/productive-ui/.artifacts/kanso-native-30/source/scripts/excalidraw-history.mjs';
const root='/home/nvidia/ping/kanso/node_modules/@excalidraw/excalidraw/', out='/home/nvidia/ping/productive-ui/evidence/v08/kanso-native-30/native-transform-checks-02.json';
const files=['dist/dev/index.js','dist/dev/chunk-4FTI6OG3.js','dist/prod/index.js','dist/prod/chunk-K2UTITRG.js'],checks=[];
for(const file of files){const id=root+file,original=fs.readFileSync(id,'utf8');let code=original;const transforms=[];for(const plugin of [excalidrawHistory(),excalidrawKeyboard()]){const r=plugin.transform.call({error:message=>{throw Error(message)}},code,id);transforms.push({name:plugin.name,applied:Boolean(r)});if(r)code=r.code;}
const check=cp.spawnSync(process.execPath,['--check','--input-type=module'],{input:code,encoding:'utf8'});
checks.push({file,version:JSON.parse(fs.readFileSync(root+'package.json')).version,transforms,parseExit:check.status,stderr:check.stderr});if(check.status!==0)process.exitCode=1;}
fs.writeFileSync(out,JSON.stringify({checkedAt:new Date().toISOString(),checks},null,2));console.log(JSON.stringify(checks));
