return {df:(await R.execFile('df',['-B1',R.base])).stdout,owned:(await R.execFile('du',['-B1','--max-depth=2',R.art,R.docs,R.ev],{maxBuffer:600000})).stdout};
