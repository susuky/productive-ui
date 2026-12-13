const {order,sizes,path,fs,out}=require('./common.cjs'),{execFileSync}=require('node:child_process')
process.chdir(out)
for(let [prefix,names] of [['core',['match-B','compare-B','restore-A-first','undo-A']],['cross-actual',['cancelled-confirm','invalid','received-first','reload']],['routes',['opened','reading','night','spell']]]){
 for(let group of [[0,1],[2,3]]){
 const names2=group.map(i=>names[i]),files=names2.flatMap(v=>order.map(a=>prefix+'/'+a+'/1440x900/'+v+'.png'))
 if(!files.every(f=>fs.existsSync(f)))continue
 execFileSync('montage',[...files,'-tile','2x','-geometry','740x462+2+2','-background','#bac5ce','sheets/'+prefix+'-'+names2.join('-')+'.jpg'])
 }
}
