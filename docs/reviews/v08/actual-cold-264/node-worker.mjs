import readline from 'node:readline';
import fs from 'node:fs';
globalThis.g = {fs};
const input = readline.createInterface({input:process.stdin, crlfDelay:Infinity});
console.log('REVIEW264_NODE_READY');
for await (const line of input) {
  const req=JSON.parse(line);
  try {await (0,eval)(`(async()=>{${req.code}\n})()`);}
  catch(error){console.log('REVIEW264_NODE_ERROR '+(error.stack || error));}
  console.log('REVIEW264_NODE_DONE');
}
