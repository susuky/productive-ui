const {promisify} = require('node:util')
const run = promisify(require('node:child_process').execFile)
const path = require('node:path')
const dir = process.argv[2] || 'visual'
require('./session.cjs')(async ({url})=>{
  const base = path.resolve(__dirname,'..')
  const result=await run(process.execPath,['guide/scripts/shoot.mjs',url,'--out','output/'+dir,'--size','1280x800,320x480','--steps','editor: wait 180','--steps','version: click #versions-button; wait 120'],{
    cwd:base,timeout:40000,env:{...process.env,CHROME_PATH:path.resolve(__dirname,'chromium')}
  })
  console.log(result.stdout,result.stderr)
})
