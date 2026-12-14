const {A,B,M,site,orig,screens,run,cf,write}=require('./use.cjs');
const dims=[
 ['rect_width','74.37px','Enter'],['rect_height','15.24mm','Tab','insert'],['selected_x','0.47cm','blur','paste'],['selected_y','0.196in','Enter','paste'],['rect_width','48.12pt','Tab'],['rect_height','3.28pc','blur'],['rect_width','27.75%','Enter'],['selected_y','9.25%','Tab','insert'],
 ['selected_x','0','Enter'],['selected_y','-3.375','Tab'],['selected_y','-2.45px','ArrowDown'],['selected_y','-6.625','up'],['selected_x','4.25mm','down','paste'],['rect_height','1.263cm','ArrowUp','insert'],['selected_x','34.32mm','Escape'],['rect_height','-7.55','Enter']
];
const limits=[['opacity','96.75','ArrowUp'],['opacity','99.17','up'],['opacity','2.67','ArrowDown'],['opacity','4.125','down'],['opacity','77.45','Enter'],['opacity','35.52','ArrowDown'],['opacity','44.35','up'],['opacity','104','Tab'],['opacity','-5','blur'],['opacity','71.5','Enter'],['rect_width','1.27px','ArrowDown'],['rect_width','0.42mm','down'],['rect_width','0.726','Enter'],['rect_width','0.19mm','ArrowDown'],['rect_width','0.53px','down'],['rect_width','-5.32','Tab'],['rect_width','0','Enter']];
const radius=[['rect_rx','8.34','Enter'],['rect_rx','11.65px','Tab'],['rect_rx','3.44mm','blur','paste'],['rect_rx','0.24cm','Enter','insert'],['rect_rx','0.136in','Tab'],['rect_rx','7.7pt','blur'],['rect_rx','0.81pc','Enter'],['rect_rx','4.52%','Tab'],['rect_rx','2.08mm','ArrowUp'],['rect_rx','7.61px','down'],['rect_rx','0.482','ArrowDown'],['rect_rx','0.21pt','down'],['rect_rx','999.79px','up'],['rect_rx','999.43','ArrowUp'],['rect_rx','0','Enter']];
async function exercise(s,cases){
let {Open,act,p,shot,K,type,snap,actH,cycle,dl,steps,wh,enter,L,input,mb,drag,id}=s;
await Open();for(let i=0;i<cases.length;i++){let [f,t,k,how='type']=cases[i],tag=String(i).padStart(2,'0')+' '+f+' '+t+' '+k+' '+how;
await act('#silt');let a=await snap(tag+' initial');if(!a.sel.includes('silt')){await shot('lost'+i);break}
await act(input(f));await K('Control+a');if(how==='insert')await p.keyboard.insertText(t);else if(how==='paste'){await type(t);await K('Control+a');await K('Control+c');await K('Backspace');await K('Control+v')}else await type(t);
await snap(tag+' draft');if(k==='blur')await act('#cape');else if(['up','down'].includes(k))await act('#'+f+' #'+k+'Button');else await K(k);let b=await snap(tag+' acted',{f,t,k,how,i});if(i===0||b.h[0]-a.h[0]!==1)await shot('acted'+i);if(b.h[0]>a.h[0])await cycle(tag);await dl(String(i).padStart(2,'0'));if(i%5===0)await s.dump()}
}
;(async()=>{for(let [label,cases] of [['dims',dims],['limits',limits],['round',radius],['upstream',[dims[0],dims[1],dims[2],dims[10],limits[0],limits[10],limits[12],radius[2],radius[8]]]])if(process.argv.slice(3).includes(label))await run(label,s=>exercise(s,cases),label==='upstream'?[screens[0]]:screens,label==='upstream'?orig:site)})()
