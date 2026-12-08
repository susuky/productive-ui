const fs=require('node:fs'),cp=require('node:child_process'),base=root+'/docs/reviews/v08/borrowed-refinement-256/';
const source='.artifacts/borrowed-refinement-256/addendum/candidate/candidate-v2/app.js';
const syntax=cp.spawnSync('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node',['--check',root+'/'+source],{encoding:'utf8'});
const docs=Object.fromEntries(['HANDOFF.md','source-map.json','validation.json','measurements.json'].map(name=>[name,fs.readFileSync(base+name,'utf8')]));
return {classification:'packaging observation; no product interaction',syntax:{file:source,status:syntax.status,stdout:syntax.stdout,stderr:syntax.stderr},docs};