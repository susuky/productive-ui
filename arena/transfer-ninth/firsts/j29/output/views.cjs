require('./support.cjs')(async({visit})=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]) {
 const p=await visit(w,h);
 const shot=async name=>{await p.screenshot({path:'output/'+name+w+'.png'});console.log(name,w,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.querySelector('.body').scrollHeight,document.querySelector('.body').clientHeight]))};
 if(w<760){ await shot('list');await p.tap('#review');}
 await shot('entry');
 if(w===320){await p.tap('#target');await p.fill('#target','Hello');await p.tap('#approve');await shot('error')}
 await p.context().close();
 }
});
