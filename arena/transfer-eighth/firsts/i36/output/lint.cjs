const {promisify}=require('util')
const execute=promisify(require('child_process').execFile)
require('./browser.cjs')(async({origin})=>{
 const args=['guide/scripts/shoot.mjs',origin+'/site/#fixtures/workshop.sqlite','--size','320x480,1440x900','--out','output/review','--wait','500']
 const {stdout,stderr}=await execute('node',args)
 console.log(stdout,stderr)
})
