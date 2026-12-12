from pathlib import Path
p=Path('app/index.html')
s=p.read_text()
s=s.replace('.field{background:white;', '.field{white-space:nowrap;background:white;').replace('font-size:.64em;color:var(--muted)','font-size:max(.64em,.8125rem);color:var(--muted)')
s=s.replace("plan.stock.name+' at '+plan.stock.concentration+'%'","(plan.stock.name||'Stock')+' '+fmt(plan.stock.concentration)+'% stock'")
s=s.replace("const a=document.createElement('article'),label=esc(rowName(r))","const a=document.createElement('article'),label=esc(rowName(r)),identity=esc((r.name||'Untitled mixture')+' '+(r.note||r.id)+' '+r.id)")
s=s.replace('aria-label="Edit \' +label+', 'aria-label="Edit \' +identity+').replace('aria-label="Edit \'+label+', 'aria-label="Edit \'+identity+')
s=s.replace("  const balance=$('.balance')","  for(const field of all('article input'))field.disabled=!!invalid&&field!==invalid\n  const balance=$('.balance')")
i=s.index("document.addEventListener('focusin'");j=s.index("const dialog=",i)
s=s[:i]+s[j:]
s=s.replace("if(!fields.name.trim()&&fields.name!==r.name)","if(!fields.name.trim()&&(add||fields.name!==r.name))").replace("      if(add&&!fields.name.trim()){error='Enter a mixture name.';key='name'}\n",'')
s=s.replace("if(!readError)save()","if(!readError)save()")
s=s.replace('</style>','''
main{container-type:inline-size}
.line{scroll-margin-block:130px 20px}
:is(.edit,.result,.identity,.identity>span,.gauge,#stock>span){min-width:0}
#left small,.result small{white-space:nowrap}
@media(min-width:811px) and (max-width:920px){.head{font-size:.82em}}
@container (width < 44em){
  .head{display:none}
  .line:not(.head){grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;position:relative}
  .identity{grid-column:1/-1;margin-right:46px}
  .remove{position:absolute;top:14px;right:0}
  .result{text-align:left}
  .caption{display:block;margin-bottom:4px;font-weight:500;letter-spacing:0;color:var(--muted)}
  .totals>strong{grid-column:1/2}
}
@container (width < 16em){
  .balance{display:flex;flex-direction:column;align-items:stretch;position:static}
  #stock{justify-content:space-between}
  #left{border:0;padding:0;max-width:none}
  .title .group{flex-wrap:wrap;gap:0}
  .line:not(.head){grid-template-columns:minmax(0,1fr)}
}
</style>''')
p.write_text(s)
