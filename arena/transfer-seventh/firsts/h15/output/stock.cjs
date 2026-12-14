const fs=require('fs'),assert=require('node:assert/strict');
process.env.BASE_PRODUCT='yes';
const run=require('./host.cjs');
const gesture=require('./gesture.cjs');
const suite=process.argv[2]||'pass1';
run(async open=>{
  for(const kind of ['native','portable']){
    const h=await open(1440);
    try{
      const {page,choose,menu}=h;
      await choose(()=>menu('File','Open','Open File'),'output/'+suite+'/1440/'+kind+'.json');
      const work=await page.evaluate(()=>({count:AppConfig.layers.length,active:AppConfig.layer.id,types:AppConfig.layers.map(l=>l.type),hasProofUI:!!document.querySelector('#proof')}));
      assert.equal(work.count,3);
      assert.equal(work.active,4);
      assert.equal(work.hasProofUI,false);
      const expected='data:image/png;base64,'+fs.readFileSync('output/'+suite+'/1440/native.png').toString('base64');
      const wrong=await page.evaluate(async data=>{
        const img=new Image();img.src=data;await img.decode();
        const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
        const ctx=c.getContext('2d');
        ctx.drawImage(img,0,0);
        const a=ctx.getImageData(0,0,c.width,c.height).data;
        const x=FileSave.build_save_canvas('PNG','All').canvas;
        const b=x.getContext('2d').getImageData(0,0,x.width,x.height).data;
        let n=0;
        for(let i=0;i<a.length;i++)n+=a[i]!==b[i];
        return n;
      },expected);
      assert.equal(wrong,0);
      await gesture(h,'#canvas_minipaint',.14,.67,.84,.67);
      const newCount=await page.evaluate(()=>AppConfig.layers.length);
      assert.equal(newCount,4);
      await h.shot('stock-'+suite+'-'+kind+'-new-edit');
      console.log({kind,work,wrong,newCount,errors:h.errors,outside:h.outside});
    }finally{await h.ctx.close()}
  }
})
