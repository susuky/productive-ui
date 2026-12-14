// A yarn stripe keeps its exact share of the width. Paint the twill at a
// human-readable scale even when the ends themselves are sub-pixel.
const noise=Float32Array.from({length:104729},()=>Math.random()-0.5);
const n=i=>noise[(i+noise.length)%noise.length];
export function draw(canvas,plan,palette,repeat) {
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(!width||!height)return;
 const scale=Math.max(2,Math.min(devicePixelRatio,3));
 const w=canvas.width=Math.round(width*scale),h=canvas.height=Math.round(height*scale);
 const context=canvas.getContext('2d');
 const fabric=context.createImageData(w,h),data=fabric.data;
 const ends=plan.stripes.reduce((s,a)=>s+a.ends,0);
 const colors=plan.stripes.map(({yarn})=>palette[yarn].hex.match(/[\da-f]{2}/gi).map(c=>parseInt(c,16)));
 const bounds=[];let cumulative=0;
 for(const s of plan.stripes)bounds.push(cumulative+=s.ends);
 const period=w/repeat;
 const step=Math.max(scale*2.45,Math.min(scale*3.6,period/ends));
 const columns=[],rows=[];
 for(let x=0;x<w;x++){
  const pos=((x+.5)/period%1)*ends;
  const color=colors[bounds.findIndex(end=>end>pos)]||colors[0];
  const f=x/step,thread=Math.floor(f);
  columns.push({color,thread,curve:Math.sin(Math.PI*(f-thread)),grain:n(13*thread)*.11,
   top:scale*(1+n(thread)*1.6+n(x)*.7),bottom:h-scale*(1.65+n(thread*7)*2.8+n(x)*.8)});
 }
 for(let y=0;y<h;y++){
  const f=y/(step*.8),row=Math.floor(f);
  rows.push({row,curve:Math.sin(Math.PI*(f-row)),grain:n(173*row)*.07});
 }
 for(let y=0,k=0;y<h;y++){
  const wy=rows[y];
  for(let x=0;x<w;x++,k+=4){
   const wx=columns[x];
   if(y<wx.top||y>wx.bottom)continue;
   const high=(wx.thread-wy.row+3*h)%3!==0;
   let light=(high?wx.curve:wy.curve)*.32+(high?wy.curve:wx.curve)*.12-.298+wx.grain+wy.grain+n(y*w+x)*.17;
   const glint=(high?2:7)+light*33;
   data[k]=wx.color[0]*(1+light)+glint;
   data[k+1]=wx.color[1]*(1+light)+glint;
   data[k+2]=wx.color[2]*(1+light)+glint;
   data[k+3]=255;
  }
 }
 context.putImageData(fabric,0,0);
}
export function scaleMarks(element,width,format) {
 const spacing=Math.max(63,parseFloat(getComputedStyle(element).fontSize)*5.6);
 let places=Math.max(1,Math.floor(element.clientWidth/spacing));
 const raw=width/places,exp=10**Math.floor(Math.log10(raw));
 let step=[1,2,2.5,5,10].map(n=>exp*n).find(x=>x>=raw)||width;
 let html='<span style="left:0">0</span>';
 for(let i=1;i<places*5;i++){
  const value=i*step/5;if(value>=width)break;
  const percent=value/width*100;
  const major=i%5===0;
  html+='<i style="left:'+percent+'%" class="'+(major?'major':'')+'"></i>';
  if(major && (100-percent)*element.clientWidth>spacing*100)html+='<span style="left:'+percent+'%">'+format(value)+'</span>';
 }
 element.innerHTML=html+'<span>'+format(width)+' cm</span>';
}
export function segments(node,count){
 let visible=Math.max(1,Math.floor(node.clientWidth/72));
 if(count<=visible){
  node.innerHTML=Array.from({length:count},(_,i)=>'<span>Repeat '+(i+1)+'</span>').join('');
 }else{
  node.innerHTML='<span>'+count+' repeats</span>';
 }
}
