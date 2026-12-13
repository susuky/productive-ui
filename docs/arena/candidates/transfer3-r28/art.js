// Original vector illustrations for the recipe shelf.
const art = (() => {
  const svg = (view, body) => '<svg aria-hidden="true" focusable="false" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  const g = (x,y,angle,scale,body) => '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+body+'</g>';
  const dot = (x,y,rx,ry,c) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
  const p = (d,c) => '<path fill="'+c+'" d="'+d+'"/>';
  const line = (d,c,w) => '<path d="'+d+'" stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'" fill="none"/>';
  const rep = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const tomato = p('M-3-19C-32-25-32 14-12 22C1 28 23 20 25 3C29-18 9-23-3-19','#ed592f')+
    p('M-23 8Q-1 28 24-4C28 14 9 29-10 22Q-19 20-23 8','#cf4323')+
    p('M-3-16Q-11-27-21-19L-8-14L-17-7Q-7-7-2-12L5-4L4-13Q12-11 18-19L4-18Q10-25 5-27Z','#254d38')+
    line('M-15-3Q-20 1-17 6','#ffb99a',3);
  const leaf = p('M0 0Q-30-17-10-32Q-7-46 8-37Q20-33 14-19Q19-9 0 0','#54915e')+
    line('M0 3L1-27M1-12L10-21M1-18L-7-26','#a3c171',1.7);
  const mush = p('M-6-2L-8 13Q-7 19 6 16L5-2','#fce5b0')+dot(0,-3,16,6,'#673b28')+
    p('M-16-3C-19-22 13-28 16-4Q9 5-16-3','#9b5733')+
    p('M-10-11L-2-10L-3-15L1-11L9-13L4-9L9-6L0-8L-6-5L-4-9','#ffd897');
  const carrot = g(0,-20,-34,.58,leaf)+g(2,-21,12,.7,leaf)+g(0,-23,44,.48,leaf)+
    p('M-13-19C-11-30 11-27 13-21C16-10 3 35 0 36Q-5 34-13-19','#ee742e')+
    line('M-10-13L-4-13M5-5L10-5M-6 7L-2 7','#bb5420',2.2);
  const scallion = dot(0,0,4.8,3.2,'#347543')+dot(0,-.6,2.6,1.6,'#bedb83');
  const egg = p('M-32-7Q-25-25-9-22Q7-30 17-18C42-15 40 12 23 16Q12 30-8 24Q-37 24-32-7','#fffef3')+
    dot(0,0,15,14,'#eda032')+dot(0,-2,14,12,'#ffb927')+line('M-8-6L-4-9','#fff3a4',3);
  const meat = p('M-19-6L-9-14L15-11L20 6L10 14L-14 10Z','#9f4e22')+
    p('M-18-7L-10-15L16-12L12 4L-15 1Z','#e7a050')+
    p('M-14-9L-11-13L14-10L11-7ZM-16-4L2-5L-4-2','#bd672c');
  const tofu = p('M-13-7L12-9L14 6L-10 12Z','#eeb868')+p('M-14-8L5-12L13-8L-5-2Z','#fffef1')+p('M-5-2L13-8L14 6L-6 12Z','#fff4d5');
  const cloth = (col) => g(110,5,-12,1,p('M-128-100H128V100H-128Z',col)+
     '<g stroke="#fff" opacity=".43" stroke-width="3">'+rep(13,i=>'<path d="M'+(i*20-120)+' -110v220"/>')+
     rep(11,i=>'<path d="M-128 '+(i*20-100)+'h256"/>')+'</g>');
  const herbs = (n) => rep(n,i=>{
    const r=Math.sqrt((i+1)/n), a=i*2.4;
    return g(Math.cos(a)*r*62,Math.sin(a)*r*40,i*93,.7+i%3*.14,scallion);
  });
  const rice = dot(0,0,71,48,'#fff4c9')+rep(107,i=>{
    const r=Math.sqrt((i+1)/107), a=i*2.4;
    return g(Math.cos(a)*r*68,Math.sin(a)*r*44,i*79,1,dot(0,0,4.5,2.2,['#f2d994','#fffef0','#efcf82'][i%3]));
  });
  const custom = r=>{
    const labels=r.ingredients.map(x=>x.name).join(' ');
    const soup=/湯|羹|粥/.test(r.title);
    let bowl=/米|飯/.test(labels)?rice:dot(0,0,71,46,soup?'#f1bc66':'#fce3ab');
    const food=[];
    if(/肉|豬|雞腿|牛/.test(labels))food.push(meat);
    if(/菇/.test(labels))food.push(mush);
    if(/蛋/.test(labels))food.push(egg);
    if(/豆腐/.test(labels))food.push(tofu);
    if(/番茄|蕃茄/.test(labels))food.push(tomato);
    if(/紅蘿蔔|胡蘿蔔/.test(labels))food.push(carrot);
    if(/瓜|菜|筍|豆|蔥/.test(labels)||!food.length)food.push(leaf);
    const positions=[[-39,-12,-35],[4,-21,25],[36,4,32],[-23,18,15],[9,19,-27]];
    return bowl+positions.map(([x,y,a],i)=>{
      const f=food[i%food.length];
      return g(x,y+(f===leaf?16:0),a,f===egg?.65:f===carrot?.55:.89,f);
    }).join('')+herbs(7);
  };
  const body = (key) => {
    if(typeof key==='object')return custom(key);
    switch(key){
      case 'chicken-rice': return rice+g(-23,-20,-24,1,meat)+g(12,-15,24,1,meat)+g(34,6,-23,1,meat)+g(-5,16,11,1,meat)+
        g(-44,0,-28,.99,mush)+g(-18,6,21,1.05,mush)+g(37,-19,32,.85,mush)+g(23,22,-22,.88,mush)+herbs(14);
      case 'tofu-soup': return dot(0,0,72,47,'#f4ab46')+rep(12,i=>g(41*Math.cos(i*2.4),26*Math.sin(i*2.4),i*15,.8,p('M-19 1Q-10-7 2-3T19-9Q15 5 4 3T-19 1','#ffe897')))+
        g(-44,-7,-15,1,tofu)+g(-6,-27,23,.85,tofu)+g(42,7,-23,1.1,tofu)+g(-7,24,5,1,tofu)+
        g(-9,-3,-12,1.1,mush)+g(32,-16,37,1,mush)+g(-38,19,-22,.83,mush)+herbs(14);
      case 'mushroom-omelet':return dot(0,0,71,46,'#b8caa6')+g(-27,8,-60,1.2,leaf)+g(34,7,59,1,leaf)+
        p('M-66 2Q-46-43 15-33Q54-34 68-1Q41 47-25 39Q-59 39-66 2','#e58a20')+
        p('M-68 0Q-43-46 12-35Q55-36 65-7Q46 33-20 31Q-54 35-68 0','#ffcc4c')+
        line('M-58 1Q-33 26 11 14T53-12M-39-17Q-29-27-10-26','#f5a433',5)+
        g(-26,-7,-18,1.04,mush)+g(10,4,19,1.04,mush)+g(35,-14,34,.74,mush)+herbs(12);
      case 'egg-rice': return rice+herbs(25)+g(-3,-2,-12,1.36,egg)+g(-39,-19,32,1,scallion)+g(32,16,32,1,scallion);
      default: return dot(0,0,71,46,'#fcdfac')+g(-28,2,-27,1.06,leaf)+g(2,-1,12,1.2,leaf)+g(20,9,57,1.11,leaf)+g(-21,11,-10,.83,tomato)+g(9,4,10,1,mush)+g(32,22,76,1,carrot)+herbs(7);
    }
  };
  const plate = (key) => {
    const rim=key==='mushroom-omelet'?'#677e47':key==='chicken-rice'?'#b2552b':'#2f645b';
    return dot(6,16,91,59,'#40301e24')+
     p('M-91-2C-89 101 91 100 91-2',rim)+dot(0,-1,92,61,'#fffcf0')+dot(0,-1,87,57,rim)+
     dot(0,-1,84,54,'#fffdf4')+dot(0,0,73,48,'#c58245')+body(key);
  };
  const sticks = g(119,5,21,1,line('M-6-64L-2 63M5-63L8 62','#773f24',5)+line('M-6-57L-6-38M5-56L6-37','#ca5233',5));
  const dish = (key,small=false) => {
    if(small)return svg('-105 -95 210 200',plate(key));
    const scheme = typeof key==='object'?
      (/湯|羹|粥/.test(key.title)?['#dfebed','#aecbd0']:/肉|雞|牛/.test(key.title)?['#f8dacf','#e8a891']:['#deebd8','#afc795']) : ({'chicken-rice':['#f3dfbb','#dfb581'],'egg-rice':['#f9e9b8','#e4bc7d'],'tofu-soup':['#dce9de','#a2c9b4'],'mushroom-omelet':['#f8dacf','#e8a891']})[key] || ['#deebd8','#afc795'];
    return svg('-180 -79 360 158',p('M-500-200H500V200H-500Z',scheme[0])+cloth(scheme[1])+sticks+g(-4,-4,-6,.923,plate(key))+
      g(-120,36,-20,.83,leaf)+g(-121,35,49,.52,leaf)+g(-106,-38,23,.98,scallion)+g(-125,-34,52,.6,scallion));
  };
  const produce = svg('0 0 245 150',
    g(163,81,18,1,p('M-80-83H80V100H-80Z','#f6cc91')+rep(9,i=>line('M-80 '+(i*20-80)+'h160M'+(i*20-80)+' -80v180','#ffdfb0',4)))+
    g(124,81,-12,1,p('M-69-37Q-69-46-55-46H59Q69-46 69-38V40Q69 49 60 49H-60Q-69 49-69 40Z','#d89255')+p('M-69-42Q-69-51-55-51H59Q69-51 69-43V35Q69 44 60 44H-60Q-69 44-69 35Z','#eeb274')+line('M54-18V15','#f8d69d',9))+
    g(106,68,63,1.19,carrot)+g(135,96,30,1.18,tomato)+g(82,91,-11,.96,tomato)+g(34,94,-40,.95,leaf)+g(163,48,37,.91,mush)+g(209,100,24,1,leaf)+g(40,32,-24,.94,mush)+g(43,127,33,.85,scallion));
  const bag = svg('0 0 200 170',dot(99,150,70,7,'#eae9dd')+g(56,78,-28,1.32,carrot)+g(85,70,13,1.34,leaf)+g(134,80,34,1.37,leaf)+g(103,69,-9,1,tomato)+g(146,67,29,.82,mush)+
    p('M40 66L51 147H145L160 66L142 70L126 65L107 70L92 65L76 69L57 65Z','#b8cf9a')+
    p('M40 66L51 147H68L57 65Z','#789265')+line('M76 80C76 124 133 124 133 80','#35563b',5)+
    g(38,144,-26,.64,tomato)+g(160,148,37,.78,mush)+g(170,114,37,.5,leaf));
  return {dish,produce,bag,mark:svg('-28 -30 56 57',g(0,0,-13,1,tomato))};
})();
