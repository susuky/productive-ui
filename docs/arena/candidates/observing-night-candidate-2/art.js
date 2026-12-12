// Locally drawn, decorative eyepiece illustrations. Each object has its own palette and texture.
const illustration = (() => {
  const images = new Map()
  const layouts = {
    'M 45': [46,'#8bc3ff', [[129,112,4],[155,97,2.5],[207,132,5],[221,204,7],[245,167,4],[282,214,5],[310,255,6],[156,191,2.5]]],
    'NGC 869': [81,'#b2baff', [[142,124,3],[187,191,3],[258,237,4],[303,116,3]]],
    'NGC 884': [37,'#ffaf77', [[187,121,4],[109,255,2.5],[212,261,4],[293,198,3]]],
    'M 42': [72,'#ff8ea5', [[179,187,4],[250,120,2],[203,207,3]]],
    'M 43': [93,'#db9bff', [[213,173,5],[297,292,2]]],
    'M 31': [24,'#ffdeb1', [[101,147,2],[254,263,3]]],
    'M 1': [55,'#ffa46f', [[177,207,2],[280,117,2]]]
  }
  return ({id,type}) => {
    if (images.has(id)) return images.get(id)
    let [seed,color,stars] = layouts[id] || [12,'#accfff',[[180,150,4],[245,219,3]]]
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const spread = () => random()+random()+random()-1.5
    const canvas = document.createElement('canvas')
    canvas.width=canvas.height=800
    const c=canvas.getContext('2d')
    c.scale(2,2)
    c.fillStyle='#060e21'
    c.fillRect(0,0,400,400)
    c.globalCompositeOperation='lighter'
    function glow(x,y,r,tint,alpha,aspect=1,angle=0) {
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      c.scale(1,aspect)
      let g=c.createRadialGradient(0,0,0,0,0,r)
      g.addColorStop(0,tint)
      g.addColorStop(.45,tint+'61')
      g.addColorStop(1,tint+'00')
      c.globalAlpha=alpha
      c.fillStyle=g
      c.fillRect(-r,-r,r*2,r*2)
      c.restore()
    }
    function speck(x,y,r,tint,alpha) {
      c.globalAlpha=alpha
      c.fillStyle=tint
      c.beginPath()
      c.arc(x,y,r,0,Math.PI*2)
      c.fill()
    }
    glow(200,186,226,'#305695',.35)
    for(let i=0;i<2500;i++) {
      let x=random()*400,y=random()*400
      speck(x,y,.12+random()**6*.72,'#d7e5ff',.2+random()*.65)
      if(i%32===0)glow(x,y,4,'#97beff',.26)
    }
    if(type==='Galaxy') {
      c.save()
      c.translate(200,200)
      c.rotate(-.51)
      glow(0,0,193,'#afcfff',.8,.35)
      for(let i=0;i<12000;i++){
        let a=random()*Math.PI*2,r=random()*169
        let d=r+spread()*14
        speck(d*Math.cos(a),.32*d*Math.sin(a)+spread()*10,random()+.2, r<60?color:'#b4d5ff',.2+.18*Math.cos(r*.35+a*2))
      }
      glow(0,0,75,color,1,.55)
      glow(0,0,37,'#ffe4cd',1,.65)
      c.restore()
    }else if(type==='Nebula'){
      for(let i=0;i<1200;i++){
        let a=random()*Math.PI*2,r=40+Math.sin(5*a)*11+spread()*32
        if(id==='M 42')r+=42*Math.cos(3*a)
        if(id==='M 43')r+=20*Math.sin(2*a)
        if(id==='M 1')r+=19
        let x=200+1.34*r*Math.cos(a),y=200+r*Math.sin(a)
        glow(x,y,4+random()**3*31,i%3?color:'#75e1ff',.042)
        speck(x,y,random()+.45,color,.17)
      }
    }else if(id!=='M 45'){
      for(let i=0;i<430;i++){
        let x=200+spread()*99,y=193+spread()*88
        let tint=i%5?'#b4dbff':color
        glow(x,y,7,tint,.22)
        speck(x,y,.4+random()**3*1.5,tint,.8)
      }
    }
    for (let [x,y,r] of stars) {
      for (let k=0;k<60;k++)glow(x+spread()*43,y+spread()*38,5+random()*35,color,.017,.56,.7)
      glow(x,y,r*8,color,.55)
      glow(x,y,r*3,color,.85)
      glow(x,y,r*6,color,1,.036)
      glow(x,y,r*6,color,1,.036,Math.PI/2)
      speck(x,y,r*.6,'#ffffff',1)
    }
    const src=canvas.toDataURL('image/jpeg',.94)
    images.set(id,src)
    return src
  }
})()
