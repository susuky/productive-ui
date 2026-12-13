require('./helper.cjs')(async open=>{
for(const [w,h] of [[1366,800],[360,640],[1024,768],[390,844],[1440,900],[320,568]]){
 const p=await open(w,h,w<600);
 await p.screenshot({path:'output/test'+w+'.png',fullPage:true});
 console.log(w,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.querySelector('#chart').clientHeight,...Array.from(document.querySelectorAll('.rows')).map(i=>[i.clientWidth,i.scrollWidth,i.clientHeight,i.scrollHeight])]));
 await p.close()
}})
