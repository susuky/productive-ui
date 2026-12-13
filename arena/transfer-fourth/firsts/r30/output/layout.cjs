const assert=require('node:assert/strict');
require('./run.cjs')(async(setup)=>{
 const p=await setup();
 for(const action of ['demo','exclude','precision','zero','empty']){
   if(action==='exclude')await p.click('#curve [data-idx="5"]');
   if(action==='precision'){
     await p.fill('#standards tr[data-i="2"] .edit','0.56321009876');
     await p.press('#standards tr[data-i="2"] .edit','Enter');
   }
   if(action==='zero'){
     await p.setInputFiles('#stdfile',{name:'constant.csv',mimeType:'text/csv',buffer:Buffer.from('id,label,concentration,response,included\na,first,1,2,true\nb,second,3,2,true')});
     await p.waitForTimeout(100);
   }
   if(action==='empty'){await p.click('#new');await p.click('#confirm')}
   for(const width of [320,360,390,430,580,581,700,786,845,946,1024,1111,1200,1261,1280,1440,1650]){
     await p.setViewportSize({width,height:800});
     await p.waitForTimeout(28);
     const issues=await p.evaluate(()=>{
       const issues=[];
       const check=s=>{const el=document.querySelector(s);if(el.clientWidth+1<el.scrollWidth)issues.push(s+' horizontal overflow '+el.scrollWidth+'px');};
       ['html','.top','.legend','.actions','.plot','.std .sectionhead','.unk .sectionhead','#stats','.data','#stdscroll','#unkscroll'].forEach(check);
       const svg=document.querySelector('#deviations svg');
       if(svg&&svg.getBoundingClientRect().bottom>document.querySelector('.plot').getBoundingClientRect().bottom)issues.push('chart overflow');
       if(document.querySelector('.axis').getBoundingClientRect().bottom>document.querySelector('.plot').getBoundingClientRect().bottom)issues.push('axis overflow');
       if(document.querySelector('#stats').clientHeight>110)issues.push('metrics wrap '+document.querySelector('#stats').clientHeight+'px');
       return issues;
     });
     if(issues.length)console.log(width,action,issues);
     if(action==='precision'&&[1024,390,320].includes(width)||action==='zero'&&[390,1440].includes(width)||action==='empty'&&[390,1440].includes(width)){
       await p.screenshot({path:'output/'+action+width+'.png',fullPage:true});
     }
   }
 }
 console.log('Layout checks complete')
})
