// Small recipe illustrations, all drawn locally.
function food(r) {
  const ingredients=r.ingredients.map(i=>i.name).join(' ')
  const type=/湯|粥/.test(r.title)?3:/煎|烘/.test(r.title)?2:/蛋/.test(r.title)?1:/雞|菇/.test(r.title+ingredients)?0:4
  const colors=['#f6e7c8','#f8dfca','#e3ead2','#ddebe8','#e7e5d5']
  const ink='#2f4538', yellow='#f2ad35', white='#fff8df'
  function oval(x,y,rx,ry,c,s='none'){
    return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+s+'"/>'
  }
  function part(x,y,deg,paths){
    return '<g transform="translate('+x+' '+y+') rotate('+deg+')">'+paths+'</g>'
  }
  function mushroom(x,y,deg){
    return part(x,y,deg,oval(0,0,19,13,'#9d5433',ink)+'<path fill="#ffdfac" stroke="none" d="m-10-8 8 5 4-7 2 7 8 1-7 3 6 7-11-5-9 4 5-7z"/>')
  }
  function cube(x,y,deg,c){
    return part(x,y,deg,'<path fill="'+c+'" d="M-14-8L3-14 15-6 14 6 0 12-15 5Z"/><path fill="#d97b2f" opacity=".27" stroke="none" d="M-14-8 1 1 15-6 14 6 0 12-15 5Z"/><path fill="none" stroke-width="1.6" d="M-14-8 1 1 15-6M1 1V11"/>')
  }
  let art=oval(122,137,75,8,'#283b3525')
  const plate=type===2
  if(plate){
    art+=oval(120,92,96,53,'#fcc865',ink)+oval(120,87,97,53,white,ink)+oval(120,87,83,43,'#ffc54b',ink)
    art+='<path fill="#eb8633" d="M39 93Q56 118 88 98T151 84Q197 97 201 73C218 126 62 158 39 93Z"/><path stroke="none" fill="#ffdf80" d="M44 82q33-44 106-32L96 69Z"/>'
  }else{
    art+='<path fill="'+['#508677','#dc6c42','','#80a6a1','#729653'][type]+'" d="M33 77q7 50 68 61h38q59-10 68-61Z"/><path fill="none" stroke="#fff9dc" d="M48 96q3 7 13 15M71 117l5 2M146 124q18-3 29-13"/>'
    art+=oval(120,76,87,40,white,ink)+oval(120,77,79,33,type===3?'#eeb450':white,ink)
    if(type!==3){
      art+='<path fill="#fff6db" d="M43 73q-6-17 12-19-1-12 15-13 10-14 25-10 10-10 22-4 16-7 29 3 17-6 25 10 17-4 17 13 15 0 9 23" stroke-linecap="round"/>'
      for(let j=0;j<43;j++){
        let a=2.39996*j,d=75*Math.sqrt(j/43)
        art+=part(120+d*Math.sin(a),69+d*.5*Math.cos(a),73*j,oval(0,0,3.5,1.6,j%3===2?'#e3be7a':'#f1da9c'))
      }
    }
  }
  if(type===0){
    art+=cube(84,57,14,'#ef9954')+cube(141,80,-9,'#e99548')+cube(107,78,-8,'#efac64')+mushroom(133,44,5)+mushroom(76,80,-16)+mushroom(169,62,19)
  }else if(type===1){
    art+='<path fill="#fffefd" d="M74 73q-16-25 14-30 6-16 31-8 18-7 23 6 37-4 26 28 4 14-18 14-18 20-34 9-41 4-42-19z"/>'
    art+=oval(121,62,23,18,'#f69426',ink)+oval(114,56,7,3,'#ffecad')
  }else if(type===2){
    art+=mushroom(80,78,-22)+mushroom(122,60,-5)+mushroom(157,82,17)+mushroom(118,105,3)
  }else if(type===3){
    art+=cube(92,68,-12,white)+cube(143,85,-13,white)+cube(122,60,4,white)+mushroom(80,88,18)+mushroom(159,66,16)
  }else{
    art+='<path fill="#80a744" d="M127 85Q78 95 71 46q40-8 56 39Z"/><path fill="#4e935c" d="M125 86Q115 36 169 40q-7 42-44 46Z"/>'
    art+=oval(105,76,16,13,'#ed6842',ink)+oval(136,72,20,13,yellow,ink)
  }
  for(const [x,y,d] of [[74,64,9],[99,91,43],[145,54,13],[152,98,-16],[179,76,42],[113,49,-41],[67,83,25],[125,91,68],[94,58,-13],[157,76,21],[132,48,36]]){
    if(type===1 && Math.abs(x-120)<23) continue
    art+=part(x,y,d,'<rect width="9" height="4.5" rx="1.5" fill="#699e48" stroke-width="1.3"/>')
  }
  return '<svg class="food" aria-hidden="true" viewBox="0 0 240 164" style="background:'+colors[type]+'"><g stroke-width="2.7" stroke="'+ink+'" stroke-linejoin="round" stroke-linecap="round">'+art+'</g></svg>'
}
