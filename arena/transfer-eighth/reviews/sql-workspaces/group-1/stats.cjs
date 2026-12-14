const {aliases,sizes,wait,write,read,time,fs}=require('./common.cjs')
function file(a,size,id){
 if(a==='Y15')return 'replay/'
 if(a==='Y06')return 'continued/'
 return 'core/'
}
const checks=read('../../judging/checks.json').map(x=>x.id)
function record(a,v,id){
 let s=v.join('x'),dir=file(a,s,id)+a+'/'+s+'/',f=dir+id+'.json'
 return read(f)
}
function cost(a,v){
 const get=id=>record(a,v,id),k=get('SW11'),t=get('SW12'),sw3=get('SW03'),sw4=get('SW04')
 const trim=actions=>actions.slice(0,actions.findIndex(x=>/^((tap|click) #workspace)/.test(x)))
 const interactions=actions=>actions.filter(x=>/^(tap|click|edit) /.test(x)).length
 return {alias:a,viewport:v,size:v.join('x'),newDraftThroughReturn:interactions(trim(sw3.actions)),renameThroughUndo:interactions(trim(sw4.actions)),keyboardTabEvents:k.details.tabCount,reverseTabEvents:k.actions.filter(x=>x.reverse).reduce((n,x)=>n+x.tabCount,0),keyboardTargetCount:k.details.reachedControls,focusReview:k.details.focusAttention.map(x=>[x.to,x.focus]),handoffTouchesOrClicks:interactions(t.actions.slice(0,-3)),filter:!!get('SW08').details.filtered}
}
module.exports={file,record,cost,checks}

