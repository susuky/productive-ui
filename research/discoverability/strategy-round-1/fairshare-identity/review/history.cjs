// Reproduce the historical examples and exercise the exposed app calculation on new bills.
const {targets,host,context,printJSON}=require('./start.cjs'),path=require('node:path');
(async()=>{
 const record={started:new Date().toISOString(),cases:{}};
 for(const t of targets)await host(t,async(browser,url)=>{
  const c=await context(browser,1440,900),p=await c.newPage();await p.goto(url,{waitUntil:'networkidle'});
  const measured=await p.evaluate(()=>{
   function bill(n,items,discount=0){return {name:'Measurement',people:Array.from({length:n},(_,i)=>'Diner '+i),items,discount,currency:'USD',mode:'percent',expected:null}}
   const oneCent=[[1,1,1],[2,1,0]].map(shares=>Fair.split(bill(3,Array.from({length:99},()=>({name:'Penny',amount:1,shares})))).net);
   let measured=0,rows=0;const violations=[];
   for(let k=0;k<270;k++){
     const n=2+k%49,m=1+k%11,discount=k%9===0?10000:k%9===1?0:(k*137)%10001;
     const items=Array.from({length:m},(_,j)=>{
      const shares=Array.from({length:n},(_,i)=>(k*17+(j+3)*(i+1)+i*i)%6);
      if(!shares.some(x=>x))shares[0]=1;
      return {name:'Test '+j,amount:1+(193*k+43*j)%10005,shares};
     });
     const b=bill(n,items,discount),r=Fair.split(b);
     const sum=a=>a.reduce((a,b)=>a+b,0);measured++;
     const ideal=b.items.map(it=>it.shares.map(w=>w*it.amount/sum(it.shares)));
     b.items.forEach((it,j)=>{
      rows++;if(sum(r.rows[j])!==it.amount||r.rows[j].some((x,i)=>x<Math.floor(ideal[j][i])||x>Math.ceil(ideal[j][i])))violations.push([k,j]);
     });
     if(sum(r.net)!==r.total||sum(r.credit)!==r.off||r.total+r.off!==sum(items.map(it=>it.amount)))violations.push([k,'totals']);
   }
   return {oneCent,measured,rows,violations};
  });
  console.log(t.alias,measured);record.cases[t.alias]=measured;await c.close();
 });
 printJSON(path.join(__dirname,'history.json'),record);
})();
