const readline=require('node:readline')
const lines=readline.createInterface({input:process.stdin,terminal:false})
;(async()=>{for await(const line of lines){if(line.trim()==='quit')break;try{await eval('(async()=>{'+line+'})()')}catch(e){console.log(e.message.slice(0,650))}console.log('>>>')}await stop()})()
