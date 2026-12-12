// Top views are painted inside the measured rectangular footprints.
const ceramic = (() => {
  const illustrations = new Map();
  const palettes = {
    P01:['#d893652e','#c79778'], P02:['#72a79a2c','#80a597'],
    P03:['#7c8ea323','#8c9eac'], P04:['#e1b66735','#c3a067']
  };
  function draw(id) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 480;
    const c = canvas.getContext('2d'), circle = Math.PI*2;
    c.scale(2.4,2.4);
    c.translate(98,96);
    let k = 1;
    const random = () => (1 + Math.sin(19.33*k++ + Math.sin(k*11.68)*13.65))/2;
    function glaze(r,colors,shadow=false,dx=-.13) {
      const g = c.createRadialGradient(dx*r,dx*r,0,0,0,r);
      colors.forEach(([t,s])=>g.addColorStop(t,s));
      c.save();
      if(shadow){
        c.shadowBlur = 12; c.shadowOffsetY = 10; c.shadowOffsetX = 7;
        c.shadowColor = '#36250d54';
      }
      c.beginPath();c.arc(0,0,r,0,circle);c.fillStyle=g;c.fill();c.restore();
    }
    function ring(r,width,color,start=0,end=circle) {
      c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function flecks(r,n,dark,light){
      for(let i=0;i<n;i++) {
        const d = r*Math.sqrt((random()+random()+random())%1), t = circle*random();
        const rad = .12+.6*random()**5;
        c.beginPath();c.arc(Math.cos(t)*d,Math.sin(t)*d,rad,0,circle);
        c.fillStyle = random()>.43 ? dark : light;c.fill();
      }
    }
    function sprig(x,y,a,scale){
      c.save(); c.translate(x,y);c.rotate(a);c.scale(scale,scale);
      c.beginPath(); c.moveTo(0,0);c.quadraticCurveTo(-10,-35,10,-70);
      c.strokeStyle='#355578';c.lineWidth=1.8;c.stroke();
      for(let i=0;i<7;i++){
        c.save();
        const f=(i+1)/8;
        c.translate(-20*f+30*f*f,-70*f);c.rotate(i===6?.47:(i%2?1.33:-.79));
        c.scale(.85+.23*random(),1.12-.05*i);
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-7,-8,-6,-17,1,-24);
        c.bezierCurveTo(7,-13,7,-8,0,0);c.fillStyle=i%2?'#36638dcf':'#163e68df';c.fill();
        c.beginPath();c.moveTo(0,0);c.lineTo(1,-17);c.strokeStyle='#ffffff5c';c.lineWidth=.8;c.stroke();
        c.restore();
      }
      c.restore();
    }
    if(id==='P03'){
      glaze(92,[[0,'#fffef6'],[.6,'#f7f2e4'],[.7,'#dfd9c9'],[.76,'#f0e8d8'],[.95,'#fffef2'],[.98,'#ebe3d3'],[1,'#93846e']],true,.08);
      ring(88,2.2,'#2c5179');ring(85,1,'#7294a6');ring(69,1.2,'#365d7f');
      for(let i=0;i<52;i++){
        c.rotate(circle/52);c.beginPath();c.moveTo(0,72);
        c.quadraticCurveTo(-5,80,0,83);c.quadraticCurveTo(5,79,0,72);
        c.fillStyle=i%2?'#274c71cb':'#2a5486e2';c.fill();
      }
      sprig(-35,36,.66,1.12);sprig(-18,36,1.37,.77);sprig(-36,22,.02,.59);
      flecks(90,1300,'#6151314a','#fff9');
      ring(90,1.5,'#fff8',2.65,5.4);
    }else if(id==='P02'){
      glaze(89,[[0,'#bfe3d8'],[.32,'#b3dad0'],[.69,'#589488'],[.89,'#275d58'],[1,'#123a37']],true,-.37);
      flecks(88,2500,'#0d302d35','#eaffe535');
      for(let i=0;i<7;i++)ring(42+i*4.5,2,'#00271c0c');
      glaze(40,[[0,'#1c4139'],[.6,'#183e37'],[.91,'#438178'],[1,'#47756c']],false,-.27);
      glaze(30,[[0,'#172626'],[.65,'#122522'],[.77,'#284842'],[.82,'#d8c39c'],[.9,'#eadabd'],[.97,'#a4cabd'],[1,'#699e8c']],true,.2);
      ring(29,2.8,'#fff7',2.6,5.1);
    }else if(id==='P04'){
      c.translate(-17,2); c.rotate(-.27);
      c.save();c.beginPath();c.ellipse(78,0,26,24,0,0,circle);c.lineWidth=13;c.strokeStyle='#9f5c20';
      c.shadowBlur=8;c.shadowOffsetY=7;c.shadowColor='#61361066';c.stroke();c.restore();
      c.strokeStyle='#e9af4e';c.lineWidth=10;c.stroke();
      glaze(75,[[0,'#ffebba'],[.63,'#f8cd70'],[.85,'#d89033'],[.92,'#ad5d1c'],[.94,'#fff4cd'],[.98,'#fdde8e'],[1,'#aa6729']],true,.23);
      ring(46,2,'#b8781b21');ring(72,2,'#fffe',2.4,5.2);
      flecks(74,1200,'#683d1150','#fff9');
    }else{
      glaze(90,[[0,'#f7c597'],[.3,'#e09a6c'],[.65,'#cd744a'],[.92,'#973e21'],[.95,'#ffe4b7'],[.98,'#e6a776'],[1,'#8e411f']],true,.17);
      for(let j=0;j<24;j++)ring(36+2*j,1.1,j%2?'#6e280818':'#fffad320');
      ring(33,1.5,'#782b171e');ring(86,2,'#fff9',2.72,5.2);
      flecks(88,2000,'#591b0c54','#fff1bd75');
    }
    return canvas.toDataURL();
  }
  return id => {
    const type = Object.hasOwn(palettes,id) ? id : 'P01';
    if(!illustrations.has(type))illustrations.set(type,draw(type));
    const [tone,edge]=palettes[type];
    return {image:illustrations.get(type),tone,edge};
  };
})();
