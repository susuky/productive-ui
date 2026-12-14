#!/usr/bin/env node
const {chromium}=require('playwright')
const dir=process.argv.find(v=>v.startsWith('--user-data-dir=')).slice('--user-data-dir='.length)
chromium.launchPersistentContext(dir,{headless:true,args:['--remote-debugging-port=0']}).then(async ctx=>{
  await ctx.route('**/*', r=> ['127.0.0.1','localhost'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort())
  process.on('SIGTERM',()=>ctx.close())
})
