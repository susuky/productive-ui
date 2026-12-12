'use strict'
const Geometry=(()=>{
  const tasks=[
    {
      name:'Parallelogram',shape:[[4,2],[11,2],[8,7],[1,7]],box:[4,2,7,5],
      cuts:[[[4,2],[4,7]]],
      moves:[{kind:'move',id:1,dx:7,dy:0}],
      steps:['Cut straight down from (4, 2) to (4, 7).','Slide the left triangle 7 squares right. Its sloping edge meets the other sloping edge.'],
      why:'The base stays 7 units long. The perpendicular height is 5 units. The sloping side is longer than the height.'
    },
    {
      name:'Triangle',shape:[[2,2],[10,8],[2,8]],box:[2,5,8,3],
      cuts:[[[2,5],[6,5]]],
      moves:[{kind:'turn',id:1},{kind:'move',id:1,dx:4,dy:3}],
      steps:['Cut across halfway up the triangle, from (2, 5) to (6, 5).','Turn the top triangle 180°. Move it 4 squares right and 3 down.'],
      why:'The 8-unit base stays the same. Folding the height into two equal parts makes a rectangle 3 units high. Its area is half of 8 × 6.'
    },
    {
      name:'Trapezoid',shape:[[4,2],[8,2],[10,6],[2,6]],box:[3,2,6,4],
      cuts:[[[3,4],[3,6]],[[9,4],[9,6]]],
      moves:[{kind:'turn',id:1},{kind:'move',id:1,dx:1,dy:-2},{kind:'turn',id:2},{kind:'move',id:2,dx:-1,dy:-2}],
      steps:['Cut from (3, 4) to (3, 6), then from (9, 4) to (9, 6).','Turn both small triangles 180°. Slide each 2 squares up and 1 toward the center.'],
      why:'The two parallel sides measure 4 and 8 units. Their average is 6. The pieces fill a rectangle 6 units wide and 4 high.'
    }
  ]
  const tolerance=1e-8
  const cross=([x,y],[a,b],[u,v])=>(a-x)*(v-y)-(b-y)*(u-x)
  const area=poly=>Math.abs(poly.reduce((s,p,i)=>s+cross([0,0],p,poly[(i+1)%poly.length]),0))/2
  const total=pieces=>pieces.reduce((s,p)=>s+area(p),0)
  const inside=([x,y])=>x>=-tolerance&&x<=12+tolerance&&y>=-tolerance&&y<=9+tolerance
  const hit=(poly,p)=>poly.every((v,i)=>cross(v,poly[(i+1)%poly.length],p)>=-tolerance)
  const label=i=>i<26?String.fromCharCode(65+i):String(i+1)
  const position=p=>'('+p.join(', ')+')'
  // All pieces are convex and have the same winding. An edge separating
  // the two polygons rules out interior overlap, including a shared seam.
  function overlap(left,right){
    const apart=(a,b)=>a.some((v,i)=>b.every(p=>cross(v,a[(i+1)%a.length],p)<=tolerance))
    return !apart(left,right)&&!apart(right,left)
  }
  function cut(poly,a,b){
    const v=poly.map(p=>cross(a,b,p))
    if(!v.some(n=>n>tolerance)||!v.some(n=>n<-tolerance))return [poly]
    const back=[],front=[],edge=[]
    for(const [i,p] of poly.entries()){
      const j=(i+1)%poly.length
      if(v[i]>=-tolerance)front.push(p)
      if(v[i]<=tolerance)back.push(p)
      if(Math.abs(v[i])<tolerance)edge.push(p)
      if((v[i]>tolerance&&v[j]<-tolerance)||(v[i]<-tolerance&&v[j]>tolerance)){
        const t=v[i]/(v[i]-v[j])
        const point=p.map((u,k)=>u+t*(poly[j][k]-u))
        edge.push(point)
        front.push(point)
        back.push(point)
      }
    }
    // Both intersections must lie on the student's actual segment.
    if(edge.some(p=>(p[0]-a[0])*(p[0]-b[0])+(p[1]-a[1])*(p[1]-b[1])>tolerance))return [poly]
    return area(front)>=area(back)?[front,back]:[back,front]
  }
  function apply(pieces,action){
    const next=[...pieces]
    const {kind,id,dx,dy,a,b}=action
    let selected=id
    if(kind==='cut'){
      if(![a,b].every(point=>Array.isArray(point)&&point.length===2&&point.every(Number.isInteger)&&inside(point)))throw Error('Use grid points on the board.')
      for(const [i,p] of pieces.entries()){
        const [large,small]=cut(p,a,b)
        if(!small)continue
        next[i]=large
        selected=next.length
        next.push(small)
      }
      if(next.length===pieces.length)throw Error('Cut all the way through a shape, from edge to edge.')
    }else{
      const piece=pieces[id]
      if(!Number.isInteger(id)||!piece)throw Error('Select a piece first.')
      let candidate
      if(kind==='turn'){
        const sums=[0,1].map(k=>Math.min(...piece.map(p=>p[k]))+Math.max(...piece.map(p=>p[k])))
        candidate=piece.map(p=>p.map((v,k)=>sums[k]-v))
      }else if(kind==='move'&&Number.isInteger(dx)&&Number.isInteger(dy)){
        candidate=piece.map(([x,y])=>[x+dx,y+dy])
      }else throw Error('Move by a whole number of squares.')
      if(!candidate.every(inside))throw Error('Keep the whole piece on the grid.')
      if(pieces.some((p,i)=>i!==id&&overlap(p,candidate)))throw Error('Pieces overlap. Place them edge to edge.')
      next[id]=candidate
    }
    return {pieces:next,selected}
  }
  function solved(pieces,task){
    const [x,y,w,h]=task.box
    return pieces.length>1&&pieces.every(poly=>poly.every(([u,v])=>u>=x-tolerance&&u<=x+w+tolerance&&v>=y-tolerance&&v<=y+h+tolerance))&&Math.abs(total(pieces)-w*h)<tolerance
  }
  function replay(project){
    const task=tasks[project.task]
    if(!task||!Array.isArray(project.actions))throw Error('Choose an Area Studio project.')
    let pieces=[task.shape]
    for(const action of project.actions)pieces=apply(pieces,action).pieces
    return pieces
  }
  function solution(task){
    const actions=task.cuts.map(([a,b])=>({kind:'cut',a,b})).concat(task.moves)
    return actions.reduce((pieces,action)=>apply(pieces,action).pieces,[task.shape])
  }
  function describe({kind,a,b,dx,dy,id}){
    if(kind==='cut')return 'Cut '+position(a)+' to '+position(b)
    if(kind==='turn')return 'Turn '+label(id)+' by 180°'
    return 'Move '+label(id)+' '+[dx?Math.abs(dx)+(dx>0?' right':' left'):'',dy?Math.abs(dy)+(dy>0?' down':' up'):''].filter(Boolean).join(', ')
  }
  return {tasks,area,total,hit,apply,solved,replay,solution,describe,label,position}
})()
