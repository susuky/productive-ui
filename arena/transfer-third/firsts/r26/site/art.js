// Original drawings for the recipe book. All ingredient symbols share the same printed palette.
const Art = (() => {
  const svg=(box,inside,cls='')=>'<svg aria-hidden="true" focusable="false" class="'+cls+'" xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'">'+inside+'</svg>'
  const path=(d,fill,outline='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+outline+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
  const stroke=(d,color,w=1)=>path(d,'none',color,w)
  const el=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>'
  const move=(item,x,y,s=1,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+item+'</g>'
  const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const pi=Math.PI, ink='#203f35', green='#19543d', basil='#497942',leaf='#93ac48', red='#d75230', cream='#fff6d9', flax='#e4b66f', gold='#f0b132',honey='#d98b31', wood='#99502a',brown='#553321';
  const logo=svg("0 0 59 53",
    path("M9 24Q8 42 17 47Q30 51 44 47Q51 43 50 24Z",green)+
    stroke("M9 28C-1 23 1 38 10 35 M50 28C60 23 58 38 49 35",green,4)+
    path("M7 21C10 11 45 8 52 21Z",green)+stroke("M26 12Q25 6 31 7T34 13",green,3.5)+
    stroke("M18 30Q18 37 22 40","#fdf3d2",3.5)+stroke("M17 10q-4-3 0-7 M40 9q4-3 1-7",red,3),'mark');
  const shroom=path("M-5-3Q-3 4-10 12Q-6 19 1 16L8 1",flax,brown,1.3)+
    path("M-17-1C-18-20 14-24 18-4Q15 5 0 3Q-13 3-17-1",wood,brown,1.5)+
    path("M-16-1Q-5 5 18-4Q11 6 0 5Q-10 4-16-1",brown)+
    path("M-9-12L0-9L7-15L4-9L13-7L3-7L-1-3L-2-7L-11-7L-4-9Z",cream)+stroke("M-5 11L-2 7",cream,1.8);
  const cube = path("M-18-7L1-15L18-9L17 6L-3 15L-18 9Z",flax,wood,1.2)+path("M-18-7L1-15L18-9L-3 0Z","#fff9df")+path("M-18-7L-3 0L-3 15L-18 9Z","#fbe5ab")+stroke("M2 4L11 0M2 7L7 5",cream,1.3)+el(-6,-7,2,1,"#efd59d")
  const chicken = path("M-19 5L-15-6Q-9-14 3-13Q15-12 19-2Q17 11 1 13Q-13 13-19 5Z",wood,brown,1.5)+path("M-18 2Q-12-13 3-12Q14-10 17-3L5 5L-10 6Z","#de8837")+path("M-13-3L-7-9L-2-10L-2-5L6-7L10-4L2-2L-5-3Z","#f8b951")+stroke("M-6-9L0-6M1-10L4-8M8-6L10-4",wood,1.8)
  const egg = path("M-15 0C-18-14-4-16 3-14C10-12 18-10 18-2C18 5 11 6 8 10C-1 22-20 14-15 0Z",cream,'#bf7936',1.2)+el(0,-1,9,8,honey)+el(-1,-3,8,6,gold)+stroke("M-6-4Q-5-7-1-7",cream,2)
  const scallion=path("M-4 18L-13-11L-8-14L0 12L-2-19L4-18L3 10L12-13L18-9L2 20Z",basil,green,1.2)+path("M-6 17L-6 2L0 10L4 0L8 4L0 21Z",cream,green,1.1)+stroke("M-10-10L-7 0M1-16L2-1M14-8L10 0",leaf,2)
  const rice=path("M-18 1Q-18-9-12-8Q-8-17-2-13Q4-18 11-10Q17-10 18 1Z",cream,"#a87537",1.2)+stroke("M-12-4L-10-5M-6-9L-4-8M-4-4L-2-5M3-10L4-8M7-5L9-6",flax,2)+path("M-19-1Q0 3 19-1Q16 14 7 14L6 17H-6L-7 14Q-16 12-19-1Z","#488180",green,1.2)+stroke("M-12 5L-9 8M-4 6L-3 10M4 6L3 10M12 5L9 8",cream,1.5)
  const bottle=(color,cap)=>path("M-5-16H5V-8Q5-5 10-3L11 15Q0 19-11 15L-10-3Q-5-6-5-8Z",color,brown,1.3)+path("M-6-18H6V-12H-6Z",cap,brown)+path("M-10 0Q0 3 10 0V11Q0 14-10 11Z",cream)+el(0,6,4,4,cap)+stroke("M-4-10V-7",cream,1.5)
  const water=path("M0-18C-2-10-15-1-13 7C-9 24 14 19 13 6Q12-3 0-18Z","#9dcacb","#346c75",1.4)+stroke("M-8 4Q-10 10-4 11",cream,2.5)
  const dry=move(shroom,6,-4,.8,22)+move(shroom,-4,6,.78,-18)
  const generic=path("M-14 14Q-19-3-7-10L17-17Q21 12-14 14",leaf,green,1.5)+stroke("M-18 18L11-12M-8 8L-7-4M0 1L11 1",green,1.7)
  function symbol(item) {
    let name=item.name+item.variant
    let pic=/香菇|菇/.test(name)?(/乾/.test(name)?dry:shroom):/肉|雞腿/.test(name)?chicken:/醬油/.test(name)?bottle(brown,red):/米|飯/.test(name)?rice:/蛋/.test(name)?egg:/豆腐/.test(name)?cube:/油/.test(name)?bottle(gold,basil):/蔥/.test(name)?scallion:/水/.test(name)?water:/胡椒/.test(name)?bottle('#cfb48c',ink):generic
    return pic;
  }
  function ingredient(item){
    return svg("-22 -22 44 44",symbol(item),"food");
  }
  function bowl(color,inside,style) {
    let ring=times(38,i=>{
      let a=i*pi/19;
      return move(el(0,0,1.4,3.2,color),111+88*Math.cos(a),69+42*Math.sin(a),1,Math.atan2(42*Math.sin(a),88*Math.cos(a))*180/pi+90)
    });
    let base=path("M17 68C23 131 62 153 111 153C160 153 197 130 205 68",color,ink,2)+
      path("M17 68Q110 116 205 68Q156 142 66 136Q26 117 17 68","#fff0bd30")+
      times(13,i=>{let a=(i-6)*.206;let x=111+84*Math.sin(a),y=70+52*Math.cos(a);return stroke('M'+x+' '+y+'l'+(-Math.sin(a)*8)+' '+(8+Math.cos(a)*7),cream,2.8)})+
      stroke("M65 137Q98 157 155 139",ink,2)
    return el(114,144,79,14,'#583a231f')+base+
    el(111,69,95,49,ink)+el(111,69,93,47,cream)+ring+el(111,69,84,39,color)+el(111,69,82,37,inside)
  }
  function scatter(n,rx,ry,cx,cy,draw){
    return times(n,i=>{
      let a=i*2.39996,r=Math.sqrt((i+.5)/n);
      return move(draw(i),cx+rx*r*Math.cos(a),cy+ry*r*Math.sin(a),1,a*52)
    })
  }
  const greens=scatter(17,45,21,111,62,i=>i%2?el(0,0,5,3,green)+el(0,0,2.5,1.5,leaf):path("M-3-2H5V2H-3Z",basil))
  const sesame=scatter(23,66,27,108,65,i=>el(0,0,1.8,.93,i%4?cream:ink))
  const grains=scatter(136,75,29,111,65,i=>el(0,0,3.1,1.6,[flax,'#f9df98',cream,'#ecc179'][i%4]))
  function soup(){
    return bowl('#9c3e26','#e8a23f')+scatter(32,74,28,111,68,i=>stroke("M-6 0Q1-2 4 1",i%2?cream:'#faca61',3.8))+
    move(cube,68,56,1.15,15)+move(shroom,153,49,1.15,20)+move(cube,124,47,.92,-10)+move(shroom,94,68,1.15,-12)+move(cube,143,75,1.14,-9)+
    move(cube,73,84,.78,12)+move(shroom,167,68,.74,40)+greens+sesame
  }
  function chickenRice(){
    return bowl('#275761','#f5cb81')+grains+
    move(chicken,74,50,1.25,-4)+move(chicken,119,49,1.4,17)+move(shroom,151,62,1.15,18)+
    move(chicken,135,83,1.1,2)+move(chicken,91,75,1.36,-15)+move(shroom,56,67,.91,-22)+move(shroom,99,48,.9,-12)+
    move(shroom,91,81,.85,-7)+move(greens,19,5,.8)+sesame
  }
  function eggRice(){
    return bowl('#2c6953','#f7e2ab')+grains+move(egg,109,62,3.08,-8)+move(greens,0,3,1.06)+sesame+
    stroke("M152 58l9-8M147 56l5-8M63 77l10-5",basil,3)
  }
  function omelet(){
    return el(113,115,90,24,'#57391126')+el(111,89,102,62,ink)+el(111,87,101,60,'#2a704f')+el(111,83,101,59,ink)+el(111,83,99,57,cream)+
    times(38,i=>move(el(0,0,1.5,3.8,green),111+93*Math.cos(i*pi/19),83+51*Math.sin(i*pi/19),1,i*180/19+90))+
    el(111,83,84,46,green)+el(111,83,82,44,'#ece4c2')+
    path("M33 92Q35 69 56 61Q80 32 117 42C178 40 194 77 186 89Q172 123 117 125Q48 124 33 92",honey,wood,2)+
    path("M35 87Q49 51 82 55Q120 30 157 54Q187 65 187 87Q149 115 103 116Q50 114 35 87",gold)+
    scatter(33,68,29,111,82,i=>el(0,0,5,2,i%2?'#fbd570':'#cf7633'))+move(shroom,71,78,1,-18)+move(shroom,138,67,1.2,25)+move(shroom,111,94,1,8)+move(greens,0,13)+move(sesame,3,19)
  }
  const meals=[chickenRice(),eggRice(),omelet(),soup()];
  function dish(r){
    const t=r.title;
    const i=['香菇雞肉炊飯','蔥花蛋拌飯','鮮菇煎蛋','香菇豆腐蛋花湯'].indexOf(t);
    if(i>=0)return svg("0 0 222 170",meals[i],"dish");
    const items=r.ingredients.slice(0,5);
    const anchors=[[],[[111,63,1.8,-12]],[[83,62,1.5,-12],[134,63,1.5,14]],
      [[74,61,1.25,-7],[145,60,1.16,15],[108,69,1.4,-4]],
      [[81,50,1.12,-12],[135,50,1,15],[75,78,1,11],[132,73,1.32,-8]],
      [[75,56,1.1,-12],[142,51,1.1,15],[73,80,.91,-5],[147,73,.86,18],[109,65,1.35,-4]]];
    let art=bowl('#385e5d','#f7de9f');
    art+=items.map((it,k)=>move(symbol(it),...anchors[items.length][k])).join('');
    return svg("0 0 222 170",art,"dish");
  }
  const carrot=path("M-17-45Q-23-61 0-63Q24-63 20-42L3 13Z","#e98337",wood,2)+stroke("M-11-41L1-39M4-33L14-32M-7-24L2-22",wood,2)+path("M-3-60Q-20-64-21-86Q-8-86-5-78Q-7-95 3-99Q11-81 5-76Q17-90 25-87Q20-66-3-60",basil,green,2)
  const basket=svg('0 0 294 224',
    el(145,195,119,15,'#e6ddc1')+
    stroke("M86 116C69 12 178 4 197 113",wood,11)+stroke("M86 116C69 12 178 4 197 113",flax,7)+
    move(carrot,202,123,1.14,26)+move(scallion,97,90,3.05,-22)+move(cube,183,110,1.87,-16)+move(shroom,147,89,1.64,-5)+move(shroom,116,117,1.45,-12)+move(egg,74,109,1.24,16)+move(generic,206,109,1.7,20)+
    path('M45 115Q147 137 249 115L226 181Q220 207 78 190Q68 187 65 176Z','#e7ae59',brown,2.2)+
    times(5,i=>stroke('M'+(55+i*3)+' '+(130+i*12)+'q'+(93-i*3)+' 20 '+(184-i*6)+' 0',wood,2.2))+
    times(11,i=>stroke('M'+(66+i*16)+' '+(125+(5-Math.abs(i-5))*1.5)+'l'+((5-i)*3.7)+' 58','#a3622f',2.7))+
    stroke('M49 116Q145 136 245 116',brown,14)+stroke('M49 116Q145 136 245 116','#f0c166',10)+
    stroke("M84 138C90 0 210 1 211 138",brown,12)+stroke("M84 138C90 0 210 1 211 138",flax,7.5)+
    el(84,138,7,7,wood)+el(211,138,7,7,wood)+el(84,137,3,3,cream)+el(211,137,3,3,cream)+
    move(shroom,50,187,1.25,-21)+move(generic,234,181,1.04,20)+move(generic,249,188,.86,55)+
    stroke("M38 57l-14-8M34 72L16 73M178 30l4-15M191 38l11-11",red,4),'basket');
  return {logo,basket,dish,ingredient}
})()
