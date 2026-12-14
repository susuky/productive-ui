const {suite,screen,A,upstream,site}=require('./lib.cjs');
const target=process.env.BASE?upstream:site;
const matrix=[
 ['selected_x','x','5.75px',5.75],['selected_y','y','3.175mm',12],['rect_width','width','1.07cm',1.07*96/2.54],['rect_height','height','0.28in',26.88],['selected_x','x','8.625pt',11.5],['selected_y','y','0.625pc',10],['rect_width','width','21.75%',42.63],['rect_height','height','18.25%',26.28],['selected_x','x','4.875%',9.555],['selected_y','y','7.5%',10.8],['rect_width','width','45.125',45.125]];
const special=[
 ['rect_width','width','1.19cm','ArrowUp'],['rect_height','height','1.766pc','ArrowDown'],['selected_x','x','4.325mm','upButton'],['selected_y','y','7.375%','downButton'],['rect_width','width','51.125','ArrowDown'],['rect_height','height','27.375','upButton'],
 ['rect_width','width','0.35px','ArrowDown'],['rect_height','height','0.42','downButton'],['rect_width','width','1.4375','ArrowDown'],['rect_height','height','1.22px','downButton'],
 ['selected_x','x','0','Tab'],['selected_y','y','-3.125','Enter'],['selected_x','x','-1.035mm','ArrowUp'],['rect_width','width','0.72px','Enter'],['rect_height','height','0.65','Tab']];
async function apply(u,id,attr,value,how,commit,label,expect){
 const {p,key,snap,pick,draft,act,undo,redo,save,shot}=u;
 await pick('plate');const before=await snap(label+' pre');
 if(how==='paste'){await draft(id,value,'bulk');await key('Control+a');await key('Control+c');await key('Escape');await snap(label+' copy');}
 await draft(id,value,how);const mid=await snap(label+' draft',{id,value,how,commit,expect});
 if(commit.endsWith('Button'))await act('#'+id+' #'+commit);else if(commit==='blur')await pick('fold');else await key(commit);
 const after=await snap(label+' post',{attr,expect});
 if(after.hist[0]>before.hist[0]){await undo();await snap(label+' undo');await redo();await snap(label+' redo')}
 if(process.env.BASE||label.startsWith('S')||label.endsWith('-6')||label.endsWith('-10')||how==='paste')await save(label+'.svg');
}
async function numeric(u,mode){
 await u.open(A,'plate');await u.snap('open');await u.shot('opened');
 if(mode===3){
 await u.pick('plate');await u.field('rect_width','2.561cm','Escape');await u.snap('cancel');
 await u.field('rect_rx','1','Enter');await u.snap('rx1');await u.key('ArrowDown');await u.snap('rx1d');
 await u.field('rect_rx','0','ArrowDown');await u.snap('rxmin');await u.field('rect_rx','1000','ArrowUp');await u.snap('rxmax');await u.field('rect_rx','0','Tab');await u.snap('rxrestore');
 for(let [i,[id,attr,v,finish]] of special.entries())await apply(u,id,attr,v,'type',finish,'S'+i);
 }else for(let [i,[id,attr,value,exp]] of matrix.entries())await apply(u,id,attr,value,['type','bulk','paste'][mode],['Enter','Tab','blur'][(i+mode)%3],'M'+mode+'-'+i,exp);
}
suite(async(b,s)=>{for(let mode of (process.env.MODES||'3012').split('').map(Number)){
 const log=await screen(b,s,u=>numeric(u,mode),'num'+mode,target);
 if(!process.env.BASE)for(let i of (mode===3?[0,3,6,9,14]:[10])){const lab=(mode===3?'S'+i:'M'+mode+'-'+i)+'.svg',item=log.find(x=>x.label==='download '+lab);if(!item)continue;
 await screen(b,s,async u=>{await u.open(item.path,'plate');await u.snap('reopen',{lab});await u.pick('fold');await u.key('ArrowRight');await u.snap('resume');await u.save('resume.svg',false)},'num'+mode+'re'+i,target)}
}})
