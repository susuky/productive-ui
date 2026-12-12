// Seven original, stylized object illustrations. The points are decorative,
// hand-composed in image space. No sky coordinates or ephemeris data.
const { execFileSync } = require('node:child_process');
const width=1200, height=800;
let seed=453;
const rand=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const noise=Float32Array.from({length:65536},()=>rand()-.5);
const get=(x,y)=>noise[(x&255)+((y&255)<<8)];
function n(x,y) {
 const u=Math.floor(x),v=Math.floor(y);
 x-=u; y-=v; x*=x*(3-2*x);y*=y*(3-2*y);
 return (1-y)*(get(u,v)*(1-x)+get(u+1,v)*x)+y*(get(u,v+1)*(1-x)+get(u+1,v+1)*x)
}
function cloud(x,y){
 let s=0,a=1;
 for(let i=0;i<8;i++){
   s+=a*n(x,y); a*=.66;
   let tx=x; x=1.62*x+1.29*y+3; y=-1.29*tx+1.62*y+16;
 }
 return s;
}
const {hypot,exp,sin,cos,pow,abs,max,min}=Math;
const files=['M45','NGC869','M42','M31','NGC884','M43','M1'];
for(const [i,file] of files.entries()){
 const raw=new Float32Array(width*height*3);
 const warm=i===4,cluster=i===0||i===1||warm,galaxy=i===3;
 const heroes=i===0?[[.36,.36,1.27],[.41,.22,.87],[.476,.32,.76],[.505,.465,1.6],[.56,.324,.83],[.612,.51,1.17],[.666,.339,1.18],[.68,.305,.6],[.443,.529,.35],[.487,.255,.32],[.526,.474,.33]]:[];
 for(let j=0;j<height;j++)for(let k=0;k<width;k++){
  const p=3*(width*j+k);
  let x=(k-602)/330,y=(j-295)/330,dist=x*x+y*y;
  let f=cloud(x*2.5+i*6,y*3.7+3),g=cloud(7*x-12*y+3,2*y+1.85*x+12);
  let c=exp(-dist*.91),gas=c*max(0,.50+f*.67+g*.27);
  let a=9+4*c+gas*12,b=15+7*c+gas*21,d=29+18*c+gas*43;
  if(cluster){
    let blue=gas*(.74+.19*g);
    if(!i) for(const [sx,sy,bright] of heroes){
      const rx=(k-width*sx)/155,ry=(j-height*sy)/195,rad=rx*rx+ry*ry;
      blue+=bright*(.43+.20*f+.25*g+.30*n(40*(rx-.34*ry)+3*f,ry*6))*exp(-2.2*rad);
    }
    a+=blue*(warm?92:31); b+=blue*(warm?53:77); d+=blue*(warm?40:153);
  }else if(galaxy){
   const u=.866*x-.5*y,v=.5*x+.866*y;
   const r=hypot(u,3*v);
   const ring=sin(33*r+2*f+3*Math.atan2(2*v,u));
   const halo=exp(-2.3*r)*max(0,1.6+.65*ring+.81*f+g*.42);
   const core=430*exp(-7*hypot(u,1.67*v));
   a+=halo*113+core*1.31; b+=halo*133+core; d+=halo*168+core*.68;
  }else{
    const r=max(.02,hypot(x,y)),t=Math.atan2(y,x),z=i===6?1.45:.85;
    const edge=r*z+f*.23+g*.22+sin(t*3+i*4)*.125;
    const strands=.6+.4*sin(edge*29+4*f);
    const mass=max(0,.75+f*.75+g*.56)*exp(-edge*edge*2.7);
    const veins=exp(-abs(edge-.42)*4.4)*strands*(.68+.64*g);
    const light=260*exp(-8*r);
    a+=mass*(i===5?60:222)+light+145*veins;
    b+=mass*(i===5?137:50)+light+85*veins;
    d+=mass*(i===6?23:135)+light+65*veins;
  }
  const grain=(rand()+rand()+rand()-1.5)*(6+gas*12);
  raw[p]=a+grain;raw[p+1]=b+grain;raw[p+2]=d+grain;
 }
 function point(cx,cy,v,color,spike=false){
   const r=spike?Math.ceil(v*111):Math.ceil(v*16+1);
   for(let j=max(0,Math.floor(cy)-r);j<=min(height-1,Math.ceil(cy)+r);j++)for(let k=max(0,Math.floor(cx)-r);k<=min(width-1,Math.ceil(cx)+r);k++){
    const x=(k-cx)/v, y=(j-cy)/v, dd=x*x+y*y, rad=Math.sqrt(dd);
    const p=(j*width+k)*3;
    let a=exp(-dd*1.26)*450+exp(-.33*rad)*32;
    if(spike)a+=exp(-dd*.091)*465+exp(-.105*rad)*100+exp(-.033*rad)*49+210*exp(-min(abs(x+y*.10),abs(y-x*.10))*1.95-rad*.048);
    for(let l=0;l<3;l++)raw[p+l]+=a*color[l];
   }
 }
 const white=[.89,.93,1],blue=[.48,.73,1],amber=[1,.53,.25];
 for(let j=0;j<4600;j++)point(rand()*width,rand()*height,.24+rand()**5*.86,rand()<.24?amber:rand()<.5?white:blue);
 if(i===1||warm){
  for(let j=0;j<1310;j++){
   const t=rand()*6.28,r=(-Math.log(rand()))**.74*110;
   point(600+r*1.29*cos(t),287+r*sin(t),.31+rand()**4*1.57,rand()<(warm?.39:.12)?amber:white)
  }
 }
 for(let j=0;j<(i===1||warm?20:7);j++)point(235+740*rand(),136+384*rand(),.23+.38*rand(),rand()<(warm?.55:.12)?amber:blue,true)
 for(const [x,y,v] of heroes)point(width*x,height*y,v,[.53,.75,1],true);
 execFileSync('convert',['-size',width+'x'+height,'-depth','8','rgb:-','-quality','91','plates/'+file+'.webp'],{input:Buffer.from(new Uint8ClampedArray(raw))})
}
