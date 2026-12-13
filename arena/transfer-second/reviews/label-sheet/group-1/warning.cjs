const{make,shot,ports}=require('./base.cjs');const{shortEdit,set}=require('./operate.cjs');
make(async open=>{for(const [label,x] of [['overlap',100],['outside',117]]){
 const d='warning/Q30/'+label,s=await open('Q30',ports[4]);s.log=d+'/route.json';
 try{
 await shortEdit(s,d);await set(s,'X',x);await shot(s.p,d+'/initial');
 const c=await s.ctx.newCDPSession(s.p);
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:310,y:177,id:1}]});
 for(let i=1;i<=8;i++)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:310,y:177-i*12,id:1}]});
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();await s.p.waitForTimeout(400);await shot(s.p,d+'/swipe');await set(s,'X',111);await shot(s.p,d+'/fixed')
 }finally{await s.ctx.close()}
}})
