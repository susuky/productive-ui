require('./harness.cjs')('preview',async({p,touch,act,capture})=>{
  await capture('initial');
  if(touch){
    await act('#selected');
    await capture('inventory');
    await act('#list button:nth-child(2)');
    await act('#toggle');
    await capture('text');
    await act('#toggle');
  } else await act('#list button:nth-child(2)');
  await act('#left');
  await capture('rotated');
  await act('#clear');
  await capture('moved');
});
