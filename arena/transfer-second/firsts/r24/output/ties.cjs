const fs=require('node:fs'),assert=require('node:assert/strict'),document={querySelector(){}},location={href:'http://localhost/'};
eval(fs.readFileSync('site/data.js','utf8')+fs.readFileSync('output/seed.js','utf8')+
"const rows=listFor().reverse(); rows.forEach(r=>r.seed_time=''); seed(rows);assert.deepEqual([find('E50-S001').heat,find('E50-S001').lane,find('E50-S012').lane],[2,3,6]);find('E50-S009').seed_time='00:30.00'; find('E50-S003').seed_time='00:30.00';seed(rows);assert.deepEqual([find('E50-S003').lane,find('E50-S009').lane],[3,4]);console.log('Blank and timed ties pass');");
