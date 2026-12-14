const {aliases,dims,write,fs}=require('./bench.cjs'), path=require('path')
const read=f=>JSON.parse(fs.readFileSync(f))
const request=read('dispatch-request.json')
function save(order,reasons){
const captures=aliases.map(a=>({alias:a,sizes:dims.map(d=>{const file='visual/'+a+'/'+d.join('x')+'/observed.json';let x=read(file);return {file,startedAt:x.startedAt,...x.steps.at(-1).observedAt&&{finishedAt:x.steps.at(-1).observedAt},actualViewport:x.actualViewport,visualViewportScale:x.visualViewportScale,statuses:x.steps.map(s=>s.status)}})}))
write('visual.json',{task:'tool-loans',group:1,recordedAt:new Date().toISOString(),reviewOrder:aliases,order,unobservedPairs:[],reasons,captures,environment:{node:process.version,chromium:'159.0.8154.6',playwright:require('playwright/package.json').version,serviceWorkers:'block',locale:'en-US',deviceScaleFactor:1,isMobileAndHasTouch:'390 and 320 only',network:'ephemeral 127.0.0.1, same origin only',settlingMsByStep:[14500,5100,6500,14500]},requestedModel:request.requestedModel,requestedEffort:request.requestedEffort,actualModel:null,actualEffort:null,selfReport:'Codex, GPT-6 family. No exact model or effort receipt.',actualTokens:null,costUSD:null,usage:null,notes:'依序 Y04、Y32、Y31、Y30。Y04、Y32 初次攝於等候 5100ms 後，可見訊息，留在 preliminary；延長等候後按同一操作順序重攝。每種尺寸使用獨立 context，步驟四以新 context 原生匯入各自下載。'})
}
module.exports={save}
