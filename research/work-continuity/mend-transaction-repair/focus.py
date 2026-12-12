from pathlib import Path
d=Path('.artifacts/joint-iteration/mend-transaction-repair')
s=Path('scripts/work-products/mend-test.mjs').read_text()
head=s[:s.index(" await press(p,'Edit Toasters")].replace("const r={width,height,errors:[]}", "const r={width,height,errors:[],checks:[]}")
tail=s[s.index(' results.push(r);'):].replace('await fresh.close();','')
run=head.replace('[[1440,900],[390,844],[320,568]]','[[1440,900]]')+s[s.index(" if(width===1440){"):s.index(" if(width===320){")]+tail
(d/'test-adjacent.mjs').write_text(run)
run=head.replace('[[1440,900],[390,844],[320,568]]','[[320,568]]')+s[s.index("  const title='Chairs, stools & small fixes',hold="):s.index("  for(const mode of ['discard-shift'")]+s[s.index("  r.liveEditors=[];"):s.index("  const padded=")]+tail
(d/'test-live.mjs').write_text(run)
