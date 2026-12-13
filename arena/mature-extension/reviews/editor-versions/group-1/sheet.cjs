const {order,sizes,path,fs,out}=require('./common.cjs'),{execFileSync}=require('node:child_process')
process.chdir(out)
const [prefix='matched',states='initial,received-first,active',ix='1,2,3,4']=process.argv.slice(2)
fs.mkdirSync('sheets',{recursive:true})
for(let i of ix.split(',').map(Number)){
 let s=sizes[i].join('x')
 let f=states.split(',').flatMap(v=>order.map(a=>prefix+'/'+a+'/'+s+'/'+v+'.png'))
 if(f.some(n=>!fs.existsSync(n))) {console.log(f.filter(n=>!fs.existsSync(n))); continue}
 execFileSync('montage',[...f,'-tile','4x','-geometry','+4+4','-background','#b8bfca','sheets/'+prefix+'-'+s+'.png'])
}
