require('./runner.cjs')(async({width,p,press,phone})=>{
  const snap=async(name)=>{
    await p.screenshot({path:'output/'+name+width+'.png'});
    console.log(name,width,await p.evaluate(()=>{
      const dims = selector => {
        const {x,y,width,height}=document.querySelector(selector).getBoundingClientRect();return [x,y,width,height].map(Math.round);
      };
      const nodes = ['#paper','#edit','#warning','#status','.selected','.properties','.inventory','#zoom'];
      return {viewport:[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints],doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],dims:nodes.map(n=>n+':'+dims(n)),issue:document.querySelector('#warning').textContent};
    }));
  };
  await snap('first');
  await p.fill('input[name=x]','25');await p.keyboard.press('Enter');await snap('collision');
  await press('#warning .move');await snap('moved');
  if(phone){await press('#browse');await snap('list');await press('#list button:nth-child(2)');await press('#textMode');await snap('edit');}
})
