const {session,sleep,save,actions,cp,path,D}=require('./helpers.cjs');const {flow}=require('./palette-visible.cjs');
session(async({fresh,tab})=>{let b=await fresh();await Promise.all([['recover',2],['pan',2],['control',1],['preselect',2]].map(async([mode,i])=>{
 let t=await actions(await tab(b,i,'viewport-'+mode)),{p,hit,log,drag,press,k,snap,data,out}=t,x=await flow(t);await x.init();await x.open(D+'/sapphire.svg');
 const report=async n=>{await snap(n);let e=await data(n);
 let geo=await p.evaluate(()=>{let a=document.querySelector('#workarea'),rect=a.getBoundingClientRect(),s=document.querySelector('#svgcontent').getBoundingClientRect();return {bounds:[rect.x,rect.y,rect.width,rect.height],scroll:[a.scrollLeft,a.scrollTop],content:[s.x,s.y,s.width,s.height],hit:[44,54,60,62,65,70,119].map(y=>[y,document.elementFromPoint(118,y)?.id,document.elementFromPoint(207,y)?.id])}});log('geometry',n,geo);save(out+'/'+n+'-space.json',geo);console.log(mode,n,e.slice(0,2).map(a=>[a[2],a[6]]),geo.scroll)};
 await report('before');
 if(mode==='preselect'){await press('#field');await report('preselected')}
 await press('#palette-toggle');await report('opened');
 if(mode==='pan'){await hit(18,130);await drag(166,176,166,251);await report('pan');await hit(18,61);await report('pointer');}
 if(mode==='recover'){await press('#palette-toggle');await report('closed');await press('#field');await report('selected');await press('#palette-toggle');await report('reopened');}
 if(mode==='pan'||mode==='control'){let r=await p.locator('#field').boundingBox();if(r.y>58)await press('#field')}
 if(mode==='preselect'||mode==='recover'){await press('#palette-multi');await report('multi-mode');await press('#palette-toggle');await report('second-close');let r=await p.locator('#copper').boundingBox();if(r.y>58)await press('#copper');await report('second-selected');await press('#palette-toggle');await report('second-opened')}
 await x.fill();await report('applied');await press('#palette-toggle');await report('final');await t.c.close()
}))});
