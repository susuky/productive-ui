// Decorative eyepiece illustrations. All positions are invented.
function paint(id,width){
 const canvas=document.createElement('canvas'),small=width<300;
 canvas.width=width;canvas.height=small?width:Math.round(width*.70);
 const ctx=canvas.getContext('2d');
 const index=['M 45','NGC 869','M 42','M 31','NGC 884','M 43','M 1'].indexOf(id);
 const colors=[
  ['43,90,198','115,179,255'],['51,105,154','94,236,246'],
  ['159,28,95','254,141,166'],['71,98,206','255,209,143'],
  ['78,51,145','255,141,75'],['112,37,151','235,142,233'],['23,113,124','255,121,56']
 ][index]||['43,90,198','115,179,255'];
 let seed=1234+(index+2)*43;
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 function normal(){return rand()+rand()+rand()+rand()-2}
 ctx.fillStyle='#040714';ctx.fillRect(0,0,width,canvas.height);
 ctx.translate(width*.5,canvas.height*(small?.5:.396));
 const scale=width/(small?610:900);
 ctx.scale(scale,scale);
 ctx.globalCompositeOperation='lighter';
 function mist(x,y,w,h,a,color,opacity){
  ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(w,h);
  const grad=ctx.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,'rgba('+color+','+opacity+')');grad.addColorStop(.47,'rgba('+color+','+opacity*.44+')');grad.addColorStop(1,'rgba('+color+',0)');
  ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 function star(x,y,r,c){
  mist(x,y,11*r,11*r,0,c,.24);
  mist(x,y,3*r,3*r,0,c,.65);
  ctx.fillStyle='#edf8ff';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  if(r>2.8){
   ctx.save();ctx.translate(x,y);ctx.rotate(.1);
   for(let i=0;i<4;i++){
    ctx.fillStyle='#d5e5ff94';ctx.rotate(Math.PI/2);
    ctx.beginPath();ctx.moveTo(-r*.3,0);ctx.lineTo(0,r*7);ctx.lineTo(r*.3,0);ctx.fill();
   }
   ctx.restore();
  }
 }
 mist(0,0,580,330,-.38,colors[0],.38);
 for(let i=0;i<120;i++){
  const x=normal()*326;
  mist(x,normal()*140-x*.32,rand()*170+14,rand()*52+18,-.6,colors[0],.035);
 }
 for(let i=0;i<2200;i++){
  const x=rand()*920-460,y=rand()*700-300,r=(.3+rand()**5*1.5)*(small?2:1);
  ctx.fillStyle='rgba(216,231,255,'+(.18+rand()*.7)+')';ctx.fillRect(x,y,r,r);
 }
 if(index===0){
  const sisters=[[-249,-45,4],[-206,8,5.1],[-107,-57,6.1],[-54,-124,3.6],[36,-19,7.5],[164,31,5.7],[199,-49,4.1]];
  for(const [x,y,r] of sisters){
   mist(x+8,y+9,160,98,-.45,colors[0],.54);
   for(let k=0;k<18;k++)mist(x+normal()*24,y+normal()*50,rand()*125+31,rand()*18+2,-.66,colors[1],.057);
   star(x,y,small?r*1.65:r,colors[1]);
  }
  for(let i=0;i<48;i++)star(normal()*285,normal()*158,rand()*2+.6,colors[1]);
 }else if(index===1||index===4){
  for(let i=0;i<225;i++){
   const x=normal()*226;
   star(x,normal()*131-x*.24,(rand()**3*2.8+.65)*(small?1.6:1),rand()>.38?colors[1]:'125,180,255');
  }
 }else if(index===3){
  ctx.rotate(-.42);
  for(let i=0;i<7;i++)mist(0,0,490-i*60,115-i*14,0,i>3?colors[1]:colors[0],.39);
  for(let i=0;i<3200;i++){
   const r=rand()*350,a=r*.021+normal()*.33+(rand()>.5?0:Math.PI);
   const x=r*Math.cos(a),y=r*.29*Math.sin(a)+normal()*17;
   ctx.fillStyle=rand()>.3?'#dec1ad61':'#8bafff70';ctx.fillRect(x,y,1.5,1.5);
  }
  ctx.rotate(.42);
 }else{
  for(let i=0;i<410;i++){
   const a=rand()*Math.PI*2,r=(.55+.25*Math.sin(a*3)+.17*Math.cos(a*8)+normal()*.33);
   const x=Math.cos(a)*260*r,y=Math.sin(a)*160*r-x*.27;
   mist(x,y,rand()*95+10,rand()*33+2,a+.84,colors[i%2],.12);
  }
  for(let i=0;i<15;i++)star(normal()*117,normal()*67,rand()*3+.75,colors[1]);
 }
 for(let i=0;i<28;i++)star(rand()*900-450,rand()*520-270,rand()*2+.6,colors[1]);
 return canvas;
}
